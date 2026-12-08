import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
    {
        title: "Connect Toast",
        text: "Allows import of Toast POS data to your Crumbs dashboard",
    },
    {
        title: "Add External Expenses",
        text: "Allows import of external restaurant spending not tracked by Toast POS",
    },
    {
        title: "Spot Trends",
        text: "Creates dashboards/reports from your Toast and manually imported data through daily refreshes",
    },
];

const steps = [
    { title: "Step 1", text: "Get started by signing up for a Crumbs account if you haven't already" },
    { title: "Step 2", text: "Input your data from Toast" },
    { title: "Step 3", text: "Receive summaries and feedback from your growing data" },
];

function Home() {
    const { user } = useAuth();

    return (
        <div className="container">
            <section className="frame">
                <div className="frame-inner hero">
                    <div className="hero-text">
                        <p className="eyebrow">Toast API &times; Data Analysis</p>
                        <h1>Your helpful business companion</h1>
                        <p className="lead">
                            Easy to get started with, simple to view all of your data with
                        </p>
                        <div className="button-row">
                            {user ? (
                                <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
                            ) : (
                                <Link to="/register" className="btn btn-primary">Get Started</Link>
                            )}
                            <Link to="/about" className="btn btn-secondary">Learn More</Link>
                        </div>
                    </div>
                    <div className="hero-image">
                        <img src="/Crumbs%20Toast%20Data%20Integration%20Logo.png" alt="Crumbs logo" />
                    </div>
                </div>
            </section>

            <section className="section">
                <h2 className="section-title">What Crumbs Does</h2>
                <div className="card-grid">
                    {features.map((feature) => (
                        <div className="card" key={feature.title}>
                            <h3>{feature.title}</h3>
                            <p>{feature.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="section">
                <h2 className="section-title">How It Works</h2>
                <ol className="steps">
                    {steps.map((step, index) => (
                        <li className="step" key={step.title}>
                            <span className="step-number">{index + 1}</span>
                            <div>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            {!user && (
                <section className="cta">
                    <h2>Ready to get Started?</h2>
                    <Link to="/register" className="btn btn-primary">Create an Account</Link>
                </section>
            )}
        </div>
    );
}

export default Home;
