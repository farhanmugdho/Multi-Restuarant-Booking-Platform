import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getTheme, toggleTheme } from '../theme.js';

const ThemeIcon = ({ dark }) =>
  dark ? (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  ) : (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(getTheme);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand">TableVexa</Link>
        <nav className="nav-links">
          <NavLink to="/">Restaurants</NavLink>
          {user?.role === 'customer' && <NavLink to="/my-bookings">My bookings</NavLink>}
          {user?.role === 'owner' && <NavLink to="/owner">Owner dashboard</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <>
              <span className="muted">{user.name}</span>
              <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Link to="/register" className="btn">Sign up</Link>
            </>
          )}
          <button
            type="button"
            className="theme-btn"
            onClick={() => setTheme(toggleTheme())}
            aria-label={label}
            title={label}
          >
            <ThemeIcon dark={theme === 'dark'} />
          </button>
        </nav>
      </div>
    </header>
  );
}
