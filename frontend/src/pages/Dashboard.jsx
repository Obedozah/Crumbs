import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import FilterSidebar from '../components/dashboard/FilterSidebar';
import { KpiCards, MoneyCard, TrendCard, WeekdayCard } from '../components/dashboard/DashboardCharts';
import { getSales } from '../lib/api';
import { formatRange, periodKeys, previousRange } from '../lib/dates';
import { isComplete, prepareSales, summarize, trendRows, weekdayRows } from '../lib/salesSummary';

const DEFAULT_METRIC = "sales";

// Loads the sales once, then hands them to SalesView.
function Dashboard() {
    const { user } = useAuth();
    const [sales, setSales] = useState(null);
    const [error, setError] = useState("");

    // Weekly and monthly totals feed the date filter; weekday totals cover every date.
    useEffect(() => {
        const controller = new AbortController();

        Promise.all(["week", "month", "weekday"].map(group => getSales(group, controller.signal)))
            .then(([week, month, weekday]) => setSales({ week, month, weekday }))
            .catch(error => {
                if (error.name !== "AbortError") setError(`Could not load sales data: ${error.message}`);
            });

        return () => controller.abort();
    }, []);

    return (
        <div className="dash">
            <header className="dash-header">
                <div>
                    <h1>Sales overview</h1>
                    <p className="dash-sub">
                        Welcome back{user.displayName ? `, ${user.displayName}` : ""} · {user.email}
                    </p>
                </div>
                <button type="button" className="btn btn-primary">Connect Toast</button>
            </header>

            {error ? (
                <div className="dash-card chart-empty dash-error" role="alert">{error}</div>
            ) : !sales ? (
                <div className="dash-card chart-empty">Loading sales data…</div>
            ) : (
                <SalesView sales={sales} />
            )}
        </div>
    );
}

// The filters and cards. Only mounts once the data is here, so the filters
// can start on a range the data actually covers.
function SalesView({ sales }) {
    const data = useMemo(() => prepareSales(sales), [sales]);
    const [range, setRange] = useState(data?.defaultRange);
    const [metric, setMetric] = useState(DEFAULT_METRIC);

    if (!data) {
        return <div className="dash-card chart-empty">No sales data yet.</div>;
    }

    const { bounds, defaultRange } = data;
    const index = range.unit === "week" ? data.weeks : data.months;
    const totals = summarize(index, range);

    // Compare with the same number of weeks or months just before, but only
    // when the data has every day of both.
    const previous = previousRange(range);
    const canCompare = isComplete(range, bounds) && isComplete(previous, bounds);
    const periodCount = periodKeys(range).length;
    const compareLabel = periodCount === 1 ? `vs prev. ${range.unit}` : `vs prev. ${periodCount} ${range.unit}s`;

    const isDefault = range.unit === defaultRange.unit && range.start === defaultRange.start && range.end === defaultRange.end;

    function reset() {
        setRange(defaultRange);
        setMetric(DEFAULT_METRIC);
    }

    return (
        <div className="dash-layout">
            <FilterSidebar
                range={range}
                presets={data.presets}
                bounds={bounds}
                onRangeChange={setRange}
                metric={metric}
                onMetricChange={setMetric}
                coverage={data.coverage}
                canReset={!isDefault || metric !== DEFAULT_METRIC}
                onReset={reset}
            />

            <div className="dash-main">
                <KpiCards totals={totals} previous={canCompare ? summarize(index, previous) : null} compareLabel={compareLabel} />

                <TrendCard
                    rows={trendRows(index, range, metric, bounds)}
                    unit={range.unit}
                    metric={metric}
                    rangeLabel={formatRange(range.start, range.end)}
                />

                <div className="dash-row">
                    <WeekdayCard rows={weekdayRows(data.weekday, metric)} metric={metric} coverage={data.coverage} />
                    <MoneyCard totals={totals} />
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
