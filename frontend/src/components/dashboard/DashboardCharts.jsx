import { useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { METRICS, axisFormatter, formatValue } from '../../lib/format';

// One series per chart, so one color. Recharts draws SVG, which needs real
// color values rather than the CSS variables the rest of the page uses.
const CHART = {
    series: "#3b73d0",
    grid: "#ebe8e3",
    axisText: "#6b6b6b",
    cursor: "#c9c5bd",
    hoverFill: "rgba(0, 0, 0, 0.04)",
};

const AXIS_PROPS = {
    tickLine: false,
    axisLine: false,
    tick: { fontSize: 12, fill: CHART.axisText },
};

// A white card with a title, an optional subtitle, and an optional button on the right.
function Card({ title, sub, action, children }) {
    return (
        <section className="dash-card">
            <div className="dash-card-head">
                <div>
                    <h3>{title}</h3>
                    {sub && <p className="dash-card-sub">{sub}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

function ChartTooltip({ active, payload, metric }) {
    if (!active || !payload?.length) return null;
    const point = payload[0].payload;
    return (
        <div className="chart-tooltip">
            <strong>{formatValue(metric, point.value, { cents: METRICS[metric].money })}</strong>
            <span>{point.fullLabel}</span>
            {point.partial && <span>Partial data</span>}
        </div>
    );
}

function EmptyChart({ children }) {
    return <div className="chart-empty">{children}</div>;
}

/* KPI cards */

function Delta({ current, previous, label }) {
    if (!previous) return null;

    const change = ((current - previous) / previous) * 100;
    const rounded = Math.abs(change) < 0.05 ? 0 : change;
    const direction = rounded > 0 ? "up" : rounded < 0 ? "down" : "flat";
    const arrow = { up: "↑", down: "↓", flat: "→" }[direction];

    return (
        <p className={`kpi-delta kpi-delta-${direction}`}>
            <span className="kpi-delta-value">{arrow} {Math.abs(rounded).toFixed(1)}%</span> {label}
        </p>
    );
}

export function KpiCards({ totals, previous, compareLabel }) {
    const average = t => (t.orders ? t.sales / t.orders : 0);

    const cards = [
        { label: "Net sales", metric: "sales", value: totals.sales, prev: previous?.sales },
        { label: "Checks", metric: "orders", value: totals.orders, prev: previous?.orders },
        { label: "Avg check", metric: "sales", value: average(totals), prev: previous && average(previous), cents: true },
        { label: "Tips", metric: "tips", value: totals.tips, prev: previous?.tips },
        { label: "Sales tax", metric: "taxes", value: totals.taxes, prev: previous?.taxes },
    ];

    return (
        <section className="kpi-grid" aria-label="Totals for the selected dates">
            {cards.map(card => (
                <div key={card.label} className="dash-card kpi-card">
                    <p className="kpi-label">{card.label}</p>
                    <p className="kpi-value">{formatValue(card.metric, card.value, { cents: card.cents })}</p>
                    {previous && <Delta current={card.value} previous={card.prev} label={compareLabel} />}
                </div>
            ))}
        </section>
    );
}

/* Trend over time */

export function TrendCard({ rows, unit, metric, rangeLabel }) {
    const [showTable, setShowTable] = useState(false);
    const label = METRICS[metric].label;

    // Complete periods draw solid; a period with only some days of data
    // draws dashed (joined to its neighbor) so a short week doesn't read as a slump.
    const chartRows = rows.map((row, i) => {
        const touchesPartial = row.partial || rows[i - 1]?.partial || rows[i + 1]?.partial;
        return { ...row, solid: row.partial ? null : row.value, dashed: touchesPartial ? row.value : null };
    });

    let body;
    if (showTable) {
        body = (
            <div className="table-scroll">
                <table className="dash-table">
                    <thead>
                        <tr><th scope="col">{unit === "week" ? "Week" : "Month"}</th><th scope="col">{label}</th></tr>
                    </thead>
                    <tbody>
                        {rows.map(row => (
                            <tr key={row.key}><td>{row.fullLabel}{row.partial ? " (partial)" : ""}</td><td>{formatValue(metric, row.value, { cents: true })}</td></tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    } else if (rows.length === 1) {
        body = <EmptyChart>One {unit} selected. Its totals are in the cards above.</EmptyChart>;
    } else {
        body = (
            <>
                <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={chartRows} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                        <CartesianGrid vertical={false} stroke={CHART.grid} />
                        <XAxis dataKey="label" {...AXIS_PROPS} interval="preserveStartEnd" minTickGap={24} tickMargin={8} />
                        <YAxis {...AXIS_PROPS} width={64} tickFormatter={axisFormatter(metric, Math.max(...rows.map(row => row.value)))} domain={[0, "auto"]} />
                        <Tooltip content={props => <ChartTooltip {...props} metric={metric} />} cursor={{ stroke: CHART.cursor, strokeWidth: 1 }} />
                        {["solid", "dashed"].map(key => (
                            <Area
                                key={key}
                                type="linear"
                                dataKey={key}
                                stroke={CHART.series}
                                strokeWidth={2}
                                strokeDasharray={key === "dashed" ? "5 4" : undefined}
                                fill={CHART.series}
                                fillOpacity={key === "dashed" ? 0.05 : 0.1}
                                dot={false}
                                activeDot={{ r: 4, fill: CHART.series, stroke: "#fff", strokeWidth: 2 }}
                                isAnimationActive={false}
                            />
                        ))}
                    </AreaChart>
                </ResponsiveContainer>
                {rows.some(row => row.partial) && <p className="chart-note">Dashed: {unit} not complete yet</p>}
            </>
        );
    }

    const toggle = (
        <button type="button" className="dash-btn" aria-pressed={showTable} onClick={() => setShowTable(!showTable)}>
            {showTable ? "Show chart" : "Show table"}
        </button>
    );

    return (
        <Card title={`${label} by ${unit}`} sub={rangeLabel} action={toggle}>
            {body}
        </Card>
    );
}

/* Totals by weekday (every date, not the picked range) */

export function WeekdayCard({ rows, metric, coverage }) {
    const peak = Math.max(...rows.map(row => row.value));

    function renderPeakLabel({ x, y, width, value }) {
        if (value !== peak || peak === 0) return null;
        return (
            <text x={x + width / 2} y={y - 8} textAnchor="middle" fontSize={12} fontWeight={600} fill="#1f1f1f">
                {formatValue(metric, value)}
            </text>
        );
    }

    return (
        <Card title={`${METRICS[metric].label} by weekday`} sub={`All dates, ${coverage}`}>
            <ResponsiveContainer width="100%" height={280}>
                <BarChart data={rows} margin={{ top: 24, right: 8, left: 4, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke={CHART.grid} />
                    <XAxis dataKey="name" {...AXIS_PROPS} tickMargin={8} />
                    <YAxis {...AXIS_PROPS} width={64} tickFormatter={axisFormatter(metric, peak)} />
                    <Tooltip content={props => <ChartTooltip {...props} metric={metric} />} cursor={{ fill: CHART.hoverFill }} />
                    <Bar dataKey="value" fill={CHART.series} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false}>
                        <LabelList dataKey="value" content={renderPeakLabel} />
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Card>
    );
}

/* Where the money went */

export function MoneyCard({ totals }) {
    const collected = totals.sales + totals.taxes + totals.tips;
    const share = value => (collected ? (value / collected) * 100 : 0);

    const rows = [
        { key: "sales", label: "Net sales", note: "Your revenue", sign: "" },
        { key: "taxes", label: "Sales tax", note: "Owed to the state", sign: "+" },
        { key: "tips", label: "Tips", note: "Owed to staff", sign: "+" },
    ];

    return (
        <Card title="Where the money went">
            <ul className="money-list">
                {rows.map(row => (
                    <li key={row.key} className="money-row">
                        <div className="money-row-text">
                            <span>
                                <strong>{row.label}</strong>
                                <span className="money-note">{row.note} · {share(totals[row.key]).toFixed(1)}%</span>
                            </span>
                            <span className="money-value">{row.sign}{formatValue(row.key, totals[row.key], { cents: true })}</span>
                        </div>
                        <span className="share-track">
                            <span className="share-bar" style={{ width: `${share(totals[row.key])}%` }} />
                        </span>
                    </li>
                ))}
            </ul>
            <div className="money-total">
                <span>
                    <strong>Total collected</strong>
                    <span className="money-note">Net sales + tax + tips</span>
                </span>
                <span className="money-total-value">{formatValue("sales", collected, { cents: true })}</span>
            </div>
        </Card>
    );
}
