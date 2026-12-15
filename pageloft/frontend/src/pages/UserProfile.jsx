import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function UserProfile() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders')
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (filter === 'BUY') return o.orderType === 'BUY';
    if (filter === 'RENT') return o.orderType === 'RENT';
    if (filter === 'ACTIVE_RENTALS') return o.orderType === 'RENT' && ['CONFIRMED', 'SHIPPED', 'ACTIVE'].includes(o.rentalStatus);
    if (filter === 'COMPLETED_RENTALS') return o.orderType === 'RENT' && ['RETURNED', 'COMPLETED'].includes(o.rentalStatus);
    return true;
  });

  return (
    <div style={{ maxWidth: '1100px', margin: '32px auto', padding: '0 24px' }}>
      <div style={{ background: 'var(--glass-bg)', padding: '24px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <img src="/pageloft-logo.png" alt="PageLoft" style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#fff', objectFit: 'contain' }} />
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>{user?.name}</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>{user?.email}</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
        {[
          { key: 'ALL', label: 'All Orders' },
          { key: 'BUY', label: 'Buy Orders' },
          { key: 'RENT', label: 'Rental Orders' },
          { key: 'ACTIVE_RENTALS', label: 'Active Rentals' },
          { key: 'COMPLETED_RENTALS', label: 'Completed Rentals' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            style={{
              padding: '8px 16px',
              borderRadius: '999px',
              border: 'none',
              background: filter === t.key ? 'var(--color-primary)' : '#fff',
              color: filter === t.key ? '#fff' : 'var(--text-dark)',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: 'var(--shadow-xs)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading your orders...</p>
      ) : filteredOrders.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', background: 'var(--glass-bg)', borderRadius: 'var(--radius-md)' }}>
          No orders found in this category.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredOrders.map((order) => (
            <div key={order.id} style={{ background: 'var(--glass-bg)', padding: '20px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '10px' }}>
                <div>
                  <strong>Order #{order.id}</strong> — {order.book?.title}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: '999px', background: 'var(--color-accent-light)', color: 'var(--color-primary-dark)' }}>
                    {order.orderType}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: '999px', background: order.paymentStatus === 'SUCCESS' ? 'var(--color-success-bg)' : 'var(--color-warning-bg)', color: order.paymentStatus === 'SUCCESS' ? 'var(--color-success)' : 'var(--color-warning)' }}>
                    Payment: {order.paymentStatus}
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', fontSize: '0.88rem' }}>
                <div>Total: <strong>₹{order.totalAmount}</strong></div>
                <div>Delivery: <strong>{order.deliveryStatus}</strong> {order.trackingId ? `(${order.trackingId})` : ''}</div>
                {order.orderType === 'RENT' && (
                  <>
                    <div>Duration: <strong>{order.rentalDuration} days</strong></div>
                    <div>Rental Fee: <strong>₹{order.rentalFee}</strong></div>
                    <div>Deposit: <strong>₹{order.depositAmount}</strong> ({order.refundStatus})</div>
                    <div>Expected Return: <strong>{order.returnDate || 'Pending'}</strong></div>
                    <div>Rental Status: <strong>{order.rentalStatus}</strong></div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
