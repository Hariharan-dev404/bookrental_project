import React from 'react';
import { CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Membership() {
  const plans = [
    {
      name: 'Reader Basic',
      price: 'Free',
      features: ['Rent up to 1 book at a time', 'Standard 7-day rental period', '100% refundable security deposit'],
    },
    {
      name: 'PageLoft Plus',
      price: '₹299 / month',
      highlighted: true,
      features: ['Rent up to 3 books at a time', 'Extended 14-day & 30-day rentals', 'Priority payment verification', '100% refundable security deposit'],
    },
    {
      name: 'Scholar Pro',
      price: '₹599 / month',
      features: ['Rent up to 5 books at a time', 'Priority shipping & tracking', 'Dedicated support', '100% refundable security deposit'],
    },
  ];

  return (
    <div style={{ maxWidth: '1100px', margin: '48px auto', padding: '0 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary-dark)', marginBottom: '8px' }}>
        PageLoft Membership Plans
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>
        Choose a plan that fits your reading and book rental habits.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {plans.map((plan) => (
          <div
            key={plan.name}
            style={{
              background: 'var(--glass-bg)',
              backdropFilter: 'var(--glass-blur)',
              border: plan.highlighted ? '2px solid var(--color-accent)' : '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '32px 24px',
              boxShadow: plan.highlighted ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>{plan.name}</h3>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-primary)' }}>{plan.price}</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {plan.features.map((f) => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                  <CheckCircle size={16} color="var(--color-success)" /> {f}
                </li>
              ))}
            </ul>
            <Link
              to="/books"
              style={{
                marginTop: 'auto',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                background: plan.highlighted ? 'var(--color-primary)' : 'var(--color-accent)',
                color: plan.highlighted ? '#fff' : 'var(--color-primary-dark)',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              Browse Books
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
