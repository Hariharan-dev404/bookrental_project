import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('orders');
  const [trackingInputs, setTrackingInputs] = useState({});
  const [bookForm, setBookForm] = useState({
    title: '', author: '', genre: 'Fiction', price: '', rentalPrice: '', stock: 5, description: '',
  });
  const [bookImage, setBookImage] = useState(null);
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    try {
      const [sRes, oRes, uRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/orders'),
        api.get('/admin/users'),
      ]);
      setStats(sRes.data);
      setOrders(oRes.data);
      setUsers(uRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (url, body = {}) => {
    try {
      await api.post(url, body);
      setMsg('Action completed successfully');
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Action failed');
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(bookForm).forEach(([k, v]) => fd.append(k, v));
    if (bookImage) fd.append('image', bookImage);
    try {
      await api.post('/books', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg('Book added successfully!');
      setBookForm({ title: '', author: '', genre: 'Fiction', price: '', rentalPrice: '', stock: 5, description: '' });
      setBookImage(null);
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed to add book');
    }
  };

  const toggleUser = async (id) => {
    try {
      await api.patch(`/admin/users/${id}/status`);
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed to update user');
    }
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '32px auto', padding: '0 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <img src="/pageloft-logo.png" alt="PageLoft" style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fff', objectFit: 'contain' }} />
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-primary-dark)', margin: 0 }}>
          PageLoft Admin Dashboard
        </h1>
      </div>

      {msg && <div style={{ padding: '12px', background: 'var(--color-info-bg)', color: 'var(--color-info)', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>{msg}</div>}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[
          { label: 'Total Books', val: stats.totalBooks ?? 0 },
          { label: 'Total Users', val: stats.totalUsers ?? 0 },
          { label: 'Total Orders', val: stats.totalOrders ?? 0 },
          { label: 'Pending Payments', val: stats.pendingPayments ?? 0 },
          { label: 'Active Rentals', val: stats.activeRentals ?? 0 },
          { label: 'Overdue Rentals', val: stats.overdueRentals ?? 0 },
          { label: 'Pending Refunds', val: stats.pendingRefunds ?? 0 },
        ].map((s) => (
          <div key={s.label} style={{ background: 'var(--glass-bg)', padding: '16px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.label}</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary-dark)' }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['orders', 'rentals', 'add-book', 'users'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '10px 18px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: tab === t ? 'var(--color-primary)' : '#fff',
              color: tab === t ? '#fff' : 'var(--text-dark)',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {t.replace('-', ' ')}
          </button>
        ))}
      </div>

      {(tab === 'orders' || tab === 'rentals') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {orders
            .filter((o) => (tab === 'rentals' ? o.orderType === 'RENT' : true))
            .map((o) => (
              <div key={o.id} style={{ background: 'var(--glass-bg)', padding: '18px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <div>
                    <strong>Order #{o.id}</strong> • {o.userName} • <em>{o.book?.title}</em> ({o.orderType})
                  </div>
                  <div>
                    Total: <strong>₹{o.totalAmount}</strong> | Payment: <strong>{o.paymentStatus}</strong>
                  </div>
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                  Txn ID: {o.transactionId || 'N/A'} | Delivery: {o.deliveryStatus} {o.trackingId ? `(${o.trackingId})` : ''}
                  {o.orderType === 'RENT' && ` | Rental: ${o.rentalStatus} | Return: ${o.returnDate || 'N/A'} | Deposit: ₹${o.depositAmount} (${o.refundStatus})`}
                </div>

                {o.paymentScreenshot && (
                  <div style={{ marginBottom: '10px' }}>
                    <a href={o.paymentScreenshot} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600 }}>
                      View Payment Screenshot ↗
                    </a>
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  {o.paymentStatus === 'PENDING' && (
                    <>
                      <button onClick={() => handleAction(`/admin/orders/${o.id}/verify-payment`)} style={{ padding: '6px 12px', background: 'var(--color-success)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Verify Payment
                      </button>
                      <button onClick={() => handleAction(`/admin/orders/${o.id}/reject-payment`)} style={{ padding: '6px 12px', background: 'var(--color-danger)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Reject
                      </button>
                    </>
                  )}
                  {o.paymentStatus === 'SUCCESS' && o.deliveryStatus === 'PENDING' && (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        placeholder="Tracking ID"
                        value={trackingInputs[o.id] || ''}
                        onChange={(e) => setTrackingInputs({ ...trackingInputs, [o.id]: e.target.value })}
                        style={{ padding: '6px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                      />
                      <button onClick={() => handleAction(`/admin/orders/${o.id}/tracking`, { trackingId: trackingInputs[o.id] || 'TRK-' + o.id })} style={{ padding: '6px 12px', background: 'var(--color-info)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Ship
                      </button>
                    </div>
                  )}
                  {o.orderType === 'RENT' && o.paymentStatus === 'SUCCESS' && o.rentalStatus !== 'RETURNED' && o.rentalStatus !== 'COMPLETED' && (
                    <button onClick={() => handleAction(`/admin/orders/${o.id}/confirm-return`)} style={{ padding: '6px 12px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                      Confirm Return
                    </button>
                  )}
                  {o.orderType === 'RENT' && (o.rentalStatus === 'RETURNED' || o.rentalStatus === 'REFUND_PENDING') && o.refundStatus === 'PENDING' && (
                    <button onClick={() => handleAction(`/admin/orders/${o.id}/refund`)} style={{ padding: '6px 12px', background: 'var(--color-accent)', color: 'var(--color-primary-dark)', border: 'none', borderRadius: '4px', fontWeight: 600, cursor: 'pointer' }}>
                      Refund Deposit (₹{o.depositAmount})
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
      )}

      {tab === 'add-book' && (
        <form onSubmit={handleAddBook} style={{ maxWidth: '560px', background: 'var(--glass-bg)', padding: '24px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>Add New Book</h3>
          <input required placeholder="Title" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} style={{ padding: '10px', borderRadius: '4px', border: '1px solid var(--border-color)' }} />
          <input required placeholder="Author" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} style={{ padding: '10px', borderRadius: '4px', border: '1px solid var(--border-color)' }} />
          <select value={bookForm.genre} onChange={(e) => setBookForm({ ...bookForm, genre: e.target.value })} style={{ padding: '10px', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
            {['Fiction', 'Romance', 'Fantasy', 'Education', 'Others'].map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            <input required type="number" step="0.01" placeholder="Buy Price" value={bookForm.price} onChange={(e) => setBookForm({ ...bookForm, price: e.target.value })} style={{ padding: '10px', borderRadius: '4px', border: '1px solid var(--border-color)' }} />
            <input required type="number" step="0.01" placeholder="Rental Price" value={bookForm.rentalPrice} onChange={(e) => setBookForm({ ...bookForm, rentalPrice: e.target.value })} style={{ padding: '10px', borderRadius: '4px', border: '1px solid var(--border-color)' }} />
            <input required type="number" placeholder="Stock" value={bookForm.stock} onChange={(e) => setBookForm({ ...bookForm, stock: e.target.value })} style={{ padding: '10px', borderRadius: '4px', border: '1px solid var(--border-color)' }} />
          </div>
          <textarea required placeholder="Description" rows={3} value={bookForm.description} onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })} style={{ padding: '10px', borderRadius: '4px', border: '1px solid var(--border-color)' }} />
          <input type="file" accept="image/*" onChange={(e) => setBookImage(e.target.files[0])} />
          <button type="submit" style={{ padding: '12px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: 700, cursor: 'pointer' }}>
            Upload Book
          </button>
        </form>
      )}

      {tab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {users.map((u) => (
            <div key={u.id} style={{ background: 'var(--glass-bg)', padding: '14px 18px', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{u.name}</strong> ({u.email}) — <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{u.role}</span>
              </div>
              <button onClick={() => toggleUser(u.id)} style={{ padding: '6px 12px', borderRadius: '4px', border: 'none', background: u.isActive ? 'var(--color-danger)' : 'var(--color-success)', color: '#fff', cursor: 'pointer' }}>
                {u.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
