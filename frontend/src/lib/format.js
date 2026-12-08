// Number formatting shared by the dashboard cards and charts.

const money0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const money2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

// The /getSales fields, what the dashboard calls them, and whether they're money.
export const METRICS = {
    sales: { label: "Net sales", money: true },
    orders: { label: "Checks", money: false },
    tips: { label: "Tips", money: true },
    taxes: { label: "Sales tax", money: true },
};

export function formatValue(metric, value, { cents = false } = {}) {
    if (!METRICS[metric].money) return whole.format(value);
    return cents ? money2.format(value) : money0.format(value);
}

// Axis ticks: in full below 10,000, compact (10K) from there up.
export function axisFormatter(metric, maxValue) {
    const useCompact = maxValue >= 10000;
    return value => {
        const text = useCompact ? compact.format(value) : whole.format(value);
        return METRICS[metric].money ? `$${text}` : text;
    };
}
