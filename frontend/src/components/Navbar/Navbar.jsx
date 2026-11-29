
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import './Navbar.css';

const NAV_LINKS = [
    { path: '/', label: 'Home' },
    { path: '/risk-map', label: 'Risk Map' },
    { path: '/data-insights', label: 'Data Insights' },
    { path: '/awareness', label: 'Awareness' },
    { path: '/data-sources', label: 'Data Sources' },
    { path: '/leaderboard', label: 'Leaderboard' },
];

function Navbar() {
    const location = useLocation();
    const { user, logout, isAuthenticated } = useAuth();

    const [scrollY, setScrollY] = useState(0);
    const [headerVisible, setHeaderVisible] = useState(true);

    useEffect(() => {
        let lastScrollY = window.scrollY;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            setScrollY(currentScrollY);

            setHeaderVisible(
                currentScrollY <= lastScrollY || currentScrollY <= 80
            );

            lastScrollY = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header
            className="navbar"
            style={{
                background: scrollY > 60 ? 'rgba(5,13,26,.76)' : 'rgba(188, 189, 192, 0.19)',
                backdropFilter: scrollY > 60 ? 'blur(24px) saturate(1.5)' : 'none',
                borderBottom: scrollY > 60 ? '1px solid rgba(201,168,76,.1)' : 'none',
                transform: headerVisible ? 'translateY(0)' : 'translateY(-100%)',
            }}
        >
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <div className="logo-icon">♀</div>
                    <div>
                        <div className="brand-title">SHIELD</div>
                        <div className="brand-sub">Bridging The Gap</div>
                    </div>
                </Link>

                <nav className="nav-links">
                    {NAV_LINKS.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`nav-link ${location.pathname === link.path ? 'active' : ''
                                }`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="navbar-auth">
                    {isAuthenticated ? (
                        <>
                            <span className="navbar-user-name">
                                {user.name}
                            </span>

                            <button
                                type="button"
                                className="btn-login"
                                onClick={logout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="btn-login">
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
