import React, { useState } from "react";
import {BarChart, Bar, XAxis, YAxis, CartesianGrid,Tooltip,Legend, ResponsiveContainer} from "recharts";
import "./JerryTestPage.css";

export default function JerryTestPage() {
    const [graphData, setGraphData] = useState(null);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [group, setGroup] = useState("month");
    const options = ["month", "week", "weekday"];
    
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [metrics, setMetrics] = useState({sales: true, taxes: false, tips: false});

    // Toggle graph selections
    function handleMetricChange(event) {
        const { name, checked } = event.target;

        setMetrics(prev => ({
            ...prev,
            [name]: checked
        }));
    }

    // Request data from Flask
async function getGraphData(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
        const params = new URLSearchParams({ group_by: group });
        const response = await fetch(`http://localhost:5000/getSales?${params}`);

        if (!response.ok) {
            throw new Error(`Request failed (${response.status})`);
        }

        const data = await response.json();
        console.log(data);
        setGraphData(Array.isArray(data) ? data : Object.values(data));

    } catch (error) {
        setError(error.message || "Could not load graph data.");
        setGraphData(null);

    } finally {
        setLoading(false);
    }
}

// Determine which bars should appear
const selectedMetrics = Object.keys(metrics).filter(key => metrics[key]);

    return (
        <main className="jerry-test-page">

            {/* DATE AND GROUP FORM */}

            <div className="graph-Form-Box">

                <form onSubmit={getGraphData}>
                    <label>Group:</label>

                    <select
                        value={group}
                        onChange={(e) => setGroup(e.target.value)}
                    >
                        {options.map(item => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                    <label>Start Date</label>
                    <input type="date" value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />

                    <label>End Date</label>
                    <input type="date" value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Loading..." : "Submit"}
                    </button>
                </form>

            </div>


            {/* GRAPH CONTENT */}

            <div className="graph-content">
                <div className="graph-radio-box">
                    <h3>Display Data</h3>

                    <label>
                        <input type="checkbox" name="sales"
                            checked={metrics.sales}
                            onChange={handleMetricChange}/>
                        Sales
                    </label>
                    <br/>

                    <label>
                        <input type="checkbox" name="taxes"
                            checked={metrics.taxes}
                            onChange={handleMetricChange}/>
                        Taxes
                    </label>
                    <br/>

                    <label>
                        <input type="checkbox" name="tips"
                            checked={metrics.tips}
                            onChange={handleMetricChange}/>
                        Tips
                    </label>

                </div>


                {/* RECHARTS GRAPH */}
                <div className="graph-box">
                    {error && (
                        <p role="alert">{error}</p>
                    )}

                    {graphData && selectedMetrics.length === 0 && (
                        <p>Select at least one metric to display.</p>
                    )}

                    {graphData && selectedMetrics.length > 0 && (

                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={graphData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                
                                {/* labels */}
                                <XAxis dataKey="period" />
                                <YAxis />
                                {/* labels */}
                                
                                {/* Highlight Labels */}
                                <Tooltip />
                                <Legend />
                                {/* Highlight Labels */}

                                {metrics.sales && (
                                    <Bar dataKey="sales" fill="#3b82f6"
                                        name="Sales" radius={[4, 4, 0, 0]}/>
                                )}

                                {metrics.taxes && (
                                    <Bar dataKey="taxes" fill="#10b981"
                                        name="Taxes"radius={[4, 4, 0, 0]}/>
                                )}

                                {metrics.tips && (
                                    <Bar dataKey="tips" fill="#f59e0b"
                                        name="Tips" radius={[4, 4, 0, 0]}/>
                                )}
                            </BarChart>
                        </ResponsiveContainer>

                    )}

                    {!graphData && !error && (
                        <p>Select your dates and click Submit to generate a graph.</p>
                    )}

                </div>

            </div>

        </main>
    );
}
