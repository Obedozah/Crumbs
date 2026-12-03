import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
    {
        title: "Connect Toast",
        text: "Get a headstart by importing your data here from Toast.",             /*Text Idea: Get a headstart by importing your data here from Toast. / Make use of existing data to jumpstart your work here.*/
    },
    {
        title: "See Your Numbers",
        text: "View your data in a simple way with options for a more detailed view.",             /*Text Idea: View your data in a simple way with options for a more detailed view. / We offer multiple ways for you to see your data.*/
    },
    {
        title: "Spot Trends",
        text: "Compare and contrast data to spot insightful patterns.",             /*Text Idea: Compare and contrast data to spot insightful patterns.*/
    },
];

const steps = [
    { title: "Step 1", text: "Get started by signing up for a Crumbs account if you haven't already." },             /*Text Idea: Get started by signing up for a Crumbs account if you haven't already.*/
    { title: "Step 2", text: "Input your data here or speed things up and import your data from Toast." },                    /*Text Idea: Input your data here or speed things up and import your data from Toast.*/
    { title: "Step 3", text: "Receive summaries and feedback from your growing data." },           /*Text Idea: Receive summaries and feedback from your growing data.*/
];

function Home() {
    const { user } = useAuth();

    return (
        <div className="container">
            <section className="frame">
                <div className="frame-inner hero">
                    <div className="hero-text">
                        <p className="eyebrow">Toast API &times; Data Analysis</p>
                        <h1>Your helpful business companion.</h1>                          {/*Text Idea: Your helpful business companion*/}
                        <p className="lead">
                            Easy to get started with, simple to view all of your data with                               {/*Text Idea: Easy to get started with, simple to view crucial data with.*/}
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
                            <span className="card-dot" />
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
