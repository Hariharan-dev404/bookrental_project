import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--bg-dark)',
        color: 'var(--text-white)',
        padding: '48px 24px 24px',
        marginTop: '64px',
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '32px',
          paddingBottom: '32px',
          borderBottom: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <img
              src="/pageloft-logo.png"
              alt="PageLoft"
              style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#fff', objectFit: 'contain' }}
            />
            <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-accent)' }}>PageLoft</span>
          </div>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            Your warm online bookstore and book rental destination. Buy permanently or rent with a refundable security deposit.
          </p>
        </div>

        <div>
          <h4 style={{ color: 'var(--color-accent)', marginBottom: '12px' }}>Explore</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
            <Link to="/books" style={{ color: '#e5e7eb', textDecoration: 'none' }}>All Books</Link>
            <Link to="/books/Fiction" style={{ color: '#e5e7eb', textDecoration: 'none' }}>Fiction</Link>
            <Link to="/books/Romance" style={{ color: '#e5e7eb', textDecoration: 'none' }}>Romance</Link>
            <Link to="/books/Fantasy" style={{ color: '#e5e7eb', textDecoration: 'none' }}>Fantasy</Link>
          </div>
        </div>

        <div>
          <h4 style={{ color: 'var(--color-accent)', marginBottom: '12px' }}>Return Address</h4>
          <p style={{ color: '#e5e7eb', fontSize: '0.9rem', lineHeight: 1.6 }}>
            PageLoft Library<br />
            335, Groove Street, Chennai<br />
            Tamil Nadu, India
          </p>
        </div>
      </div>

      <div style={{ textAlign: 'center', paddingTop: '20px', color: 'var(--text-light)', fontSize: '0.85rem' }}>
        © {new Date().getFullYear()} PageLoft – Online Bookstore & Book Rental Management System. All rights reserved.
      </div>
    </footer>
  );
}
