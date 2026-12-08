// Date helpers for the dashboard. Days are "YYYY-MM-DD" strings everywhere,
// which sort and compare correctly as plain strings. Math is done in UTC so
// daylight saving never shifts a day.

export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toISO(date) {
    return date.toISOString().slice(0, 10);
}

export function fromISO(iso) {
    const [year, month, day] = iso.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day));
}

export function makeISO(year, monthIndex, day) {
    return toISO(new Date(Date.UTC(year, monthIndex, day)));
}

// Today in the viewer's own time zone.
export function todayISO() {
    const now = new Date();
    return makeISO(now.getFullYear(), now.getMonth(), now.getDate());
}

export function addDays(iso, count) {
    const date = fromISO(iso);
    date.setUTCDate(date.getUTCDate() + count);
    return toISO(date);
}

// The 1st of the month `count` months away.
export function addMonths(iso, count) {
    const date = fromISO(iso);
    return makeISO(date.getUTCFullYear(), date.getUTCMonth() + count, 1);
}

// 0 = Monday ... 6 = Sunday (weeks start Monday).
export function weekdayIndex(iso) {
    return (fromISO(iso).getUTCDay() + 6) % 7;
}

export function startOfWeek(iso) {
    return addDays(iso, -weekdayIndex(iso));
}

export function startOfMonth(iso) {
    return iso.slice(0, 8) + "01";
}

export function endOfMonth(iso) {
    return addDays(addMonths(iso, 1), -1);
}

export function minISO(a, b) {
    return a < b ? a : b;
}

export function maxISO(a, b) {
    return a > b ? a : b;
}

// "Nov 9"
export function formatShort(iso) {
    const date = fromISO(iso);
    return `${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

// "Nov 9, 2026"
export function formatDay(iso) {
    return `${formatShort(iso)}, ${iso.slice(0, 4)}`;
}

// "Mon, Nov 9, 2026"
export function formatDayWithWeekday(iso) {
    return `${WEEKDAYS[fromISO(iso).getUTCDay()]}, ${formatDay(iso)}`;
}

// "Nov 9 – 15, 2026", "Oct 1 – Nov 16, 2026", "Dec 28, 2025 – Jan 3, 2026"
export function formatRange(start, end) {
    if (start === end) return formatDay(start);

    const sameYear = start.slice(0, 4) === end.slice(0, 4);
    const sameMonth = sameYear && start.slice(0, 7) === end.slice(0, 7);

    if (sameMonth) return `${formatShort(start)} – ${fromISO(end).getUTCDate()}, ${end.slice(0, 4)}`;
    if (sameYear) return `${formatShort(start)} – ${formatShort(end)}, ${end.slice(0, 4)}`;
    return `${formatDay(start)} – ${formatDay(end)}`;
}

// Sales come from /getSales as weekly totals (weeks start Monday) or monthly
// totals, so every range is a run of whole weeks or whole months:
//   { unit: "week" | "month", start, end, preset }
// `bounds` is { start, end }: the first and last day the sales data covers.
// Ranges never reach past it, so every filter shows real numbers.

export function weekRange(firstMonday, lastMonday, bounds) {
    return { unit: "week", start: maxISO(firstMonday, bounds.start), end: minISO(addDays(lastMonday, 6), bounds.end) };
}

export function monthRange(firstMonth, lastMonth, bounds) {
    return { unit: "month", start: maxISO(startOfMonth(firstMonth), bounds.start), end: minISO(endOfMonth(lastMonth), bounds.end) };
}

// Presets count back from the latest complete week or month in the data.
const PRESETS = [
    { id: "lastWeek", unit: "week", count: 1, button: "Last week", label: "Last week" },
    { id: "last4Weeks", unit: "week", count: 4, button: "4 weeks", label: "Last 4 weeks" },
    { id: "last12Weeks", unit: "week", count: 12, button: "12 weeks", label: "Last 12 weeks" },
    { id: "lastMonth", unit: "month", count: 1, button: "Last month", label: "Last month" },
    { id: "last3Months", unit: "month", count: 3, button: "3 months", label: "Last 3 months" },
];

// Only the presets the data can fill all the way, each with its range.
export function availablePresets(bounds) {
    const lastMonday = startOfWeek(addDays(bounds.end, -6));
    const lastMonth = addMonths(addDays(bounds.end, 1), -1);

    return PRESETS.flatMap(preset => {
        const isWeek = preset.unit === "week";
        const first = isWeek ? addDays(lastMonday, -7 * (preset.count - 1)) : addMonths(lastMonth, 1 - preset.count);
        if (first < bounds.start) return [];

        const range = isWeek ? weekRange(first, lastMonday, bounds) : monthRange(first, lastMonth, bounds);
        return [{ ...preset, range: { ...range, preset: preset.id } }];
    });
}

export function presetLabel(id) {
    return PRESETS.find(item => item.id === id)?.label ?? "Custom range";
}

// The /getSales period keys a range covers: Mondays for weeks, "YYYY-MM" for months.
export function periodKeys(range) {
    const keys = [];
    if (range.unit === "week") {
        for (let monday = startOfWeek(range.start); monday <= range.end; monday = addDays(monday, 7)) keys.push(monday);
    } else {
        for (let month = startOfMonth(range.start); month <= range.end; month = addMonths(month, 1)) keys.push(month.slice(0, 7));
    }
    return keys;
}

// "4 weeks", "1 month"
export function describeLength(range) {
    const count = periodKeys(range).length;
    return `${count} ${range.unit}${count === 1 ? "" : "s"}`;
}

// The same number of weeks or months just before the range. Not clamped to
// the data, so the caller can tell when the data doesn't reach back that far.
export function previousRange(range) {
    const count = periodKeys(range).length;
    if (range.unit === "week") {
        const monday = startOfWeek(range.start);
        return { unit: "week", start: addDays(monday, -7 * count), end: addDays(monday, -1) };
    }
    const first = startOfMonth(range.start);
    return { unit: "month", start: addMonths(first, -count), end: addDays(first, -1) };
}
