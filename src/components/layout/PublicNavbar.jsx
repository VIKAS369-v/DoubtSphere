import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Moon, Sparkles, Sun, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getRoleDashboardPath } from '../../utils/helpers';

export default function PublicNavbar() {
  const { settings, toggleTheme, currentUser } = useApp();
  const navigate = useNavigate();

  return (
    <header className="public-navbar">
      <div className="public-navbar-inner">
        <Link to="/" className="brand-mark">
          <span className="brand-icon">
            <Sparkles size={18} />
          </span>
          <span>DoubtSphere</span>
        </Link>

        <nav className="public-nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `public-nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <a href={`${import.meta.env.BASE_URL}#how-it-works`} className="public-nav-link">
            How It Works
          </a>
          <a href={`${import.meta.env.BASE_URL}#universe-preview`} className="public-nav-link">
            Knowledge Universe
          </a>
          <NavLink to="/about" className={({ isActive }) => `public-nav-link ${isActive ? 'active' : ''}`}>
            About
          </NavLink>
        </nav>

        <div className="public-nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-label="Toggle theme"
          >
            {settings.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {currentUser ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate(getRoleDashboardPath(currentUser.role))}
            >
              Open Dashboard <ArrowRight size={14} />
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Demo Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
