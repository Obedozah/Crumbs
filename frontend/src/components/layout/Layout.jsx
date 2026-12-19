import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

// The frame every page sits in. Suspense covers pages that load on demand,
// so the navbar and footer stay on screen while one downloads.
function Layout() {
    return (
        <div className="app-shell">
            <Navbar />
            <main className="page-main">
                <Suspense fallback={null}>
                    <Outlet />
                </Suspense>
            </main>
            <Footer />
        </div>
    );
}

export default Layout;
