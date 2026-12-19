// Dashboard numbers worked out from the rows /getSales returns:
//   group_by=week    -> [{ period: "2026-11-02", orders, sales, tips, taxes }]  (period = the week's Monday)
//   group_by=month   -> [{ period: "2026-11", ... }]
//   group_by=weekday -> [{ period: "Monday", ... }]  (every date added together)
// /getSales adds 1 to "orders" for every check, so the dashboard calls it "Checks".

import { MONTH_NAMES, addDays, availablePresets, endOfMonth, formatDay, formatShort, minISO, periodKeys, startOfWeek, todayISO, weekRange } from "./dates";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DEFAULT_PRESET = "last12Weeks";

// Rows keyed by period, plus the first and last period we have data for.
function indexByPeriod(rows) {
    const byKey = new Map(rows.map(row => [row.period, row]));
    const keys = [...byKey.keys()].sort();
    return { byKey, first: keys[0] ?? null, last: keys.at(-1) ?? null };
}

// Everything the dashboard works out once, when the sales arrive: rows by
// period, the days the data covers, the presets it can fill, and the
// range to start on. Null when there is no data yet.
export function prepareSales({ week, month, weekday }, today = todayISO()) {
    const weeks = indexByPeriod(week);
    const months = indexByPeriod(month);
    if (months.first === null) return null;

    const bounds = { start: `${months.first}-01`, end: minISO(endOfMonth(`${months.last}-01`), today) };
    const presets = availablePresets(bounds);
    const defaultRange = (presets.find(preset => preset.id === DEFAULT_PRESET) ?? presets[0])?.range
        ?? weekRange(startOfWeek(bounds.start), startOfWeek(bounds.end), bounds);

    return { weeks, months, weekday, bounds, presets, defaultRange, coverage: describeCoverage(months) };
}

// Whether a week or month has all of its days inside the data.
function periodInData(unit, key, bounds) {
    const start = unit === "week" ? key : `${key}-01`;
    const end = unit === "week" ? addDays(key, 6) : endOfMonth(start);
    return start >= bounds.start && end <= bounds.end;
}

// True when every week or month of the range is complete in the data.
export function isComplete(range, bounds) {
    return periodKeys(range).every(key => periodInData(range.unit, key, bounds));
}

export function summarize(index, range) {
    const totals = { sales: 0, orders: 0, tips: 0, taxes: 0 };
    for (const key of periodKeys(range)) {
        const row = index.byKey.get(key);
        if (!row) continue;
        for (const field of Object.keys(totals)) totals[field] += row[field] ?? 0;
    }
    return totals;
}

function periodLabels(unit, key) {
    if (unit === "week") {
        return { label: formatShort(key), fullLabel: `Week of ${formatDay(key)}` };
    }
    const name = MONTH_NAMES[Number(key.slice(5, 7)) - 1];
    return { label: name, fullLabel: `${name} ${key.slice(0, 4)}` };
}

// One chart point per week or month. A period cut short by the edge of the
// data is marked partial, so the chart can show it differently.
export function trendRows(index, range, metric, bounds) {
    return periodKeys(range).map(key => ({
        key,
        ...periodLabels(range.unit, key),
        value: index.byKey.get(key)?.[metric] ?? 0,
        partial: !periodInData(range.unit, key, bounds),
    }));
}

// Monday to Sunday, from the all-dates weekday totals. A missing day had no sales.
export function weekdayRows(rows, metric) {
    const byName = new Map(rows.map(row => [row.period, row]));
    return WEEKDAYS.map(name => ({
        name: name.slice(0, 3),
        fullLabel: `All ${name}s`,
        value: byName.get(name)?.[metric] ?? 0,
    }));
}

// "Sep – Nov 2026" from the monthly keys.
function describeCoverage(months) {
    const first = periodLabels("month", months.first);
    const last = periodLabels("month", months.last);
    if (months.first === months.last) return last.fullLabel;
    const sameYear = months.first.slice(0, 4) === months.last.slice(0, 4);
    return `${sameYear ? first.label : first.fullLabel} – ${last.fullLabel}`;
}
