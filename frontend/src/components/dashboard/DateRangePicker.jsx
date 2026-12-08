import { useEffect, useRef, useState } from 'react';
import {
    MONTH_NAMES, addDays, addMonths, describeLength, endOfMonth, formatDayWithWeekday, formatRange,
    makeISO, maxISO, minISO, monthRange, presetLabel, startOfMonth, startOfWeek, weekRange, weekdayIndex,
} from '../../lib/dates';

const WEEKDAY_HEADERS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function CalendarIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
    );
}

function Chevron({ direction = "down" }) {
    const paths = { down: "M6 9l6 6 6-6", left: "M15 6l-6 6 6 6", right: "M9 6l6 6-6 6" };
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={paths[direction]} />
        </svg>
    );
}

// A month of days. Picking a day picks its whole week.
function WeeksGrid({ viewMonth, draft, bounds, onPick }) {
    const lastDay = Number(endOfMonth(viewMonth).slice(8));
    const blanks = Array.from({ length: weekdayIndex(viewMonth) }, (_, i) => <div key={`blank-${i}`} className="cal-cell" />);

    const days = Array.from({ length: lastDay }, (_, i) => {
        const dayNumber = i + 1;
        const day = addDays(viewMonth, i);
        const weekday = weekdayIndex(day);

        const cellClass = ["cal-cell"];
        if (day >= draft.start && day <= draft.end) {
            cellClass.push("in-band");
            if (day === draft.start || weekday === 0 || dayNumber === 1) cellClass.push("band-left");
            if (day === draft.end || weekday === 6 || dayNumber === lastDay) cellClass.push("band-right");
        }

        return (
            <div key={day} className={cellClass.join(" ")}>
                <button
                    type="button"
                    className={`cal-day${day === draft.start || day === draft.end ? " is-selected" : ""}`}
                    disabled={day < bounds.start || day > bounds.end}
                    aria-label={`Week of ${formatDayWithWeekday(startOfWeek(day))}`}
                    onClick={() => onPick(startOfWeek(day))}
                >
                    {dayNumber}
                </button>
            </div>
        );
    });

    return (
        <div className="cal-grid">
            {WEEKDAY_HEADERS.map(name => <div key={name} className="cal-weekday">{name}</div>)}
            {blanks}
            {days}
        </div>
    );
}

// Months with no data are disabled. A month the data only partly covers
// counts as picked once the range holds all of its days that have data.
function MonthsGrid({ viewYear, draft, bounds, onPick }) {
    return (
        <div className="month-grid">
            {MONTH_NAMES.map((name, index) => {
                const monthStart = makeISO(viewYear, index, 1);
                const from = maxISO(monthStart, bounds.start);
                const to = minISO(endOfMonth(monthStart), bounds.end);
                const noData = from > to;
                const fullyPicked = !noData && draft.start <= from && draft.end >= to;
                const partlyPicked = !noData && !fullyPicked && draft.start <= to && draft.end >= from;

                return (
                    <button
                        key={name}
                        type="button"
                        className={`month-btn${fullyPicked ? " is-selected" : ""}${partlyPicked ? " is-partial" : ""}`}
                        disabled={noData}
                        aria-pressed={fullyPicked}
                        onClick={() => onPick(monthStart)}
                    >
                        {name}
                    </button>
                );
            })}
        </div>
    );
}

// Picks a run of whole weeks or whole months inside the data. Changes stay
// in a draft until Apply, so closing the popover leaves the dashboard as it was.
function DateRangePicker({ value, presets, bounds, onChange }) {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState(value);
    const [anchor, setAnchor] = useState(null); // first click of a two-click range
    const [mode, setMode] = useState(value.unit);
    const [view, setView] = useState(startOfMonth(value.end)); // month on screen (its year in month mode)
    const rootRef = useRef(null);
    const isWeekMode = mode === "week";

    // Close (without applying) on a click outside or Escape.
    useEffect(() => {
        if (!open) return undefined;

        function handlePointer(event) {
            if (!rootRef.current.contains(event.target)) setOpen(false);
        }
        function handleKey(event) {
            if (event.key === "Escape") setOpen(false);
        }

        document.addEventListener("mousedown", handlePointer);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handlePointer);
            document.removeEventListener("keydown", handleKey);
        };
    }, [open]);

    function showDraft(range) {
        setDraft(range);
        setAnchor(null);
        setMode(range.unit);
        setView(startOfMonth(range.end));
    }

    function toggleOpen() {
        if (!open) showDraft(value);
        setOpen(!open);
    }

    // First click picks one week or month; a second click turns it into a range.
    function pickPeriod(start) {
        const toRange = isWeekMode ? weekRange : monthRange;
        const first = anchor ?? start;
        setDraft({ ...toRange(minISO(first, start), maxISO(first, start), bounds), preset: null });
        setAnchor(anchor === null ? start : null);
    }

    function switchMode(nextMode) {
        setMode(nextMode);
        setAnchor(null);
    }

    // Arrows move a month at a time in week mode, a year at a time in month mode.
    function stepView(direction) {
        setView(addMonths(view, direction * (isWeekMode ? 1 : 12)));
    }

    function apply() {
        onChange(draft);
        setOpen(false);
    }

    // The arrows stop at the first and last month (or year) with data.
    const viewYear = Number(view.slice(0, 4));
    const navLabel = isWeekMode ? `${MONTH_NAMES[Number(view.slice(5, 7)) - 1]} ${viewYear}` : viewYear;
    const viewKey = isWeekMode ? view.slice(0, 7) : view.slice(0, 4);
    const atFirst = viewKey <= bounds.start.slice(0, viewKey.length);
    const atLast = viewKey >= bounds.end.slice(0, viewKey.length);
    const stepName = isWeekMode ? "month" : "year";
    const presetGroups = [["Weeks", "week"], ["Months", "month"]]
        .map(([title, unit]) => [title, presets.filter(preset => preset.unit === unit)])
        .filter(([, list]) => list.length > 0);

    return (
        <div className="date-picker" ref={rootRef}>
            <button type="button" className="date-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={toggleOpen}>
                <CalendarIcon />
                <span className="date-trigger-text">
                    <strong>{presetLabel(value.preset)}</strong>
                    <span className="date-trigger-range">{formatRange(value.start, value.end)}</span>
                </span>
                <Chevron />
            </button>

            {open && (
                <div className="date-popover" role="dialog" aria-label="Choose a date range">
                    <div className="date-presets">
                        {presetGroups.map(([title, list]) => (
                            <div key={title}>
                                <p className="date-section-label">{title}</p>
                                <div className="preset-row">
                                    {list.map(preset => (
                                        <button key={preset.id} type="button" className={`preset-btn${draft.preset === preset.id ? " is-active" : ""}`} onClick={() => showDraft(preset.range)}>
                                            {preset.button}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="date-calendar">
                        <div className="cal-toolbar">
                            <div className="segmented" role="group" aria-label="Calendar view">
                                <button type="button" className={isWeekMode ? "is-active" : ""} aria-pressed={isWeekMode} onClick={() => switchMode("week")}>Weeks</button>
                                <button type="button" className={isWeekMode ? "" : "is-active"} aria-pressed={!isWeekMode} onClick={() => switchMode("month")}>Months</button>
                            </div>

                            <div className="cal-nav">
                                <button type="button" className="icon-btn" aria-label={`Previous ${stepName}`} disabled={atFirst} onClick={() => stepView(-1)}><Chevron direction="left" /></button>
                                <span className="cal-nav-label">{navLabel}</span>
                                <button type="button" className="icon-btn" aria-label={`Next ${stepName}`} disabled={atLast} onClick={() => stepView(1)}><Chevron direction="right" /></button>
                            </div>
                        </div>

                        {isWeekMode
                            ? <WeeksGrid viewMonth={view} draft={draft} bounds={bounds} onPick={pickPeriod} />
                            : <MonthsGrid viewYear={viewYear} draft={draft} bounds={bounds} onPick={pickPeriod} />}
                        <p className="cal-hint">Click a {mode}, or two to pick a range.</p>
                    </div>

                    <div className="date-footer">
                        <div>
                            <strong>{formatRange(draft.start, draft.end)}</strong>
                            <span>{describeLength(draft)} · {presetLabel(draft.preset)}</span>
                        </div>
                        <div className="date-footer-actions">
                            <button type="button" className="dash-btn" onClick={() => setOpen(false)}>Cancel</button>
                            <button type="button" className="dash-btn dash-btn-accent" onClick={apply}>Apply</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DateRangePicker;
