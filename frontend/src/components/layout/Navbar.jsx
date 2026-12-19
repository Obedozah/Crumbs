import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        navigate('/');
    }

    return (
        <header className="navbar">
            <nav className="navbar-inner">
                <Link to="/" className="navbar-logo">
                    <img src="/favicon.png" alt="" />
                    <span>crumbs</span>
                </Link>
                <ul className="navbar-links">
                    <li><NavLink to="/" end>Home</NavLink></li>
                    <li><NavLink to="/contact">Contact</NavLink></li>
                    <li><NavLink to="/about">About</NavLink></li>
                    {user && <li><NavLink to="/dashboard">Dashboard</NavLink></li>}
                </ul>
                <div className="navbar-actions">
                    {user ? (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>Log out</button>
                    ) : (
                        <Link to="/login" className="btn btn-primary btn-sm">Log in</Link>
                    )}
                </div>
            </nav>
        </header>
    );
}

export default Navbar;
