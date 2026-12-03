import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';

// TODO: replace with Toast data
const stats = [
    { label: "Total Sales", value: "—" },
    { label: "Orders", value: "—" },
    { label: "Average Ticket", value: "—" },
    { label: "Top Item", value: "—" },
];

const groups = ["month", "week", "weekday"];
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function sortByPeriod(data, group) {
    if (group === "weekday") {
        return data.sort((a, b) => weekdays.indexOf(a.period) - weekdays.indexOf(b.period));
    }
    return data.sort((a, b) => a.period.localeCompare(b.period));
}

function formatMoney(value) {
    return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function Dashboard() {
    const { user } = useAuth();
    const [group, setGroup] = useState("month");
    const [salesData, setSalesData] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        async function getGraphData() {
            try {
                const params = new URLSearchParams({ group_by: group });
                const response = await fetch(`http://localhost:5000/getSales?${params}`);

                if (!response.ok) {
                    throw new Error(`Request failed (${response.status})`);
                }

                const data = await response.json();
                const rows = Array.isArray(data) ? data : Object.values(data);
                setError("");
                setSalesData(sortByPeriod(rows, group));

            } catch (error) {
                setError(`Could not load sales data: ${error.message}`);
            }
        }

        getGraphData();
    }, [group]);

    return (
        <div className="container">
            <header className="dashboard-header">
                <div>
                    <p className="eyebrow">Dashboard</p>
                    <h1>Welcome back{user.displayName ? `, ${user.displayName}` : ""}</h1>
                    <p className="muted">Signed in as {user.email}</p>
                </div>
                <button type="button" className="btn btn-primary">Connect Toast</button>
            </header>

            <section className="card panel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
                    <h3 style={{ margin: 0 }}>Sales Over Time</h3>
                    <div style={{ display: "flex", gap: 8 }}>
                        {groups.map(item => (
                            <button
                                key={item}
                                type="button"
                                className={`btn btn-sm ${group === item ? "btn-primary" : "btn-secondary"}`}
                                onClick={() => setGroup(item)}
                                style={{ textTransform: "capitalize" }}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </div>

                {error ? (
                    <div className="empty-state">{error}</div>
                ) : (
                    <ResponsiveContainer width="100%" height={320}>
                        <AreaChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ea913e" stopOpacity={0.4} />
                                    <stop offset="100%" stopColor="#ea913e" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid vertical={false} stroke="#edecea" />
                            <XAxis dataKey="period" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} tickFormatter={value => `$${value.toLocaleString()}`} />
                            <Tooltip formatter={value => formatMoney(value)} />
                            <Area type="monotone" dataKey="sales" name="Sales" stroke="#ea913e" strokeWidth={3} fill="url(#salesFill)" />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </section>
        </div>
    );
}

export default Dashboard;
