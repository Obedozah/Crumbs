// Calls to the Flask backend. Pages use these instead of building URLs themselves.

const API_URL = "http://localhost:5000";

// Sales totals grouped by "week", "month" or "weekday".
export async function getSales(groupBy, signal) {
    const params = new URLSearchParams({ group_by: groupBy });
    const response = await fetch(`${API_URL}/getSales?${params}`, { signal });

    if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
    }

    return response.json(); // [{ period, orders, sales, tips, taxes }]
}
