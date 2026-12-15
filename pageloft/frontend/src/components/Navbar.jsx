import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, User, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/books/Fiction', label: 'Fiction' },
    { to: '/books/Romance', label: 'Romance' },
    { to: '/books/Fantasy', label: 'Fantasy' },
    { to: '/books/Education', label: 'Education' },
    { to: '/books/Others', label: 'Others' },
  ];

  return (
    <header className="pgl-navbar">
      <div className="pgl-navbar-inner">
        <Link to="/" className="pgl-navbar-brand">
          <img src="/pageloft-logo.png" alt="PageLoft Logo" className="pgl-navbar-logo" style={{ objectFit: 'contain', background: '#fff' }} />
          <span className="pgl-navbar-name">PageLoft</span>
        </Link>

        <nav className="pgl-navbar-nav" style={{ display: 'flex' }}>
          <div className="pgl-desktop-links" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `pgl-nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin/dashboard" className={({ isActive }) => `pgl-nav-link ${isActive ? 'active' : ''}`}>
                <Shield size={16} /> Admin
              </NavLink>
            )}
            {user ? (
              <>
                {user.role !== 'ADMIN' && (
                  <NavLink to="/profile" className={({ isActive }) => `pgl-nav-link ${isActive ? 'active' : ''}`}>
                    <User size={16} /> {user.name}
                  </NavLink>
                )}
                <button onClick={handleLogout} className="pgl-nav-link" style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <NavLink to="/login" className={({ isActive }) => `pgl-nav-link ${isActive ? 'active' : ''}`}>
                <User size={16} /> Login
              </NavLink>
            )}
          </div>

          <button
            className="pgl-mobile-menu-btn"
            onClick={() => setDrawerOpen(!drawerOpen)}
            aria-label="Toggle Menu"
            style={{
              display: 'none',
              background: 'transparent',
              border: 'none',
              color: 'var(--color-primary)',
              cursor: 'pointer',
              padding: '8px',
            }}
          >
            {drawerOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>
      </div>

      {drawerOpen && (
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(20px)',
            padding: '16px 24px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              className="pgl-nav-link"
            >
              {item.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin/dashboard" onClick={() => setDrawerOpen(false)} className="pgl-nav-link">
              Admin Dashboard
            </NavLink>
          )}
          {user ? (
            <>
              {user.role !== 'ADMIN' && (
                <NavLink to="/profile" onClick={() => setDrawerOpen(false)} className="pgl-nav-link">
                  Profile ({user.name})
                </NavLink>
              )}
              <button onClick={handleLogout} className="pgl-nav-link" style={{ textAlign: 'left', border: 'none', background: 'transparent', cursor: 'pointer' }}>
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" onClick={() => setDrawerOpen(false)} className="pgl-nav-link">
              Login / Register
            </NavLink>
          )}
        </div>
      )}
    </header>
  );
}
