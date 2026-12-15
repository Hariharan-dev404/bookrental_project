import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, BookOpen, Calendar, ShieldCheck, Upload, Smartphone, QrCode } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function BookDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [book, setBook] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [mode, setMode] = useState(searchParams.get('mode') === 'rent' ? 'RENT' : 'BUY');
  const [quantity, setQuantity] = useState(1);
  const [rentalDuration, setRentalDuration] = useState(7);

  const [form, setForm] = useState({
    userName: user?.name || '',
    address: '',
    pincode: '',
    city: '',
    state: '',
    transactionId: '',
  });
  const [screenshot, setScreenshot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/books/${id}`)
      .then((res) => {
        setBook(res.data);
        setActiveImage(res.data.image || '/pageloft-logo.png');
      })
      .catch(() => setError('Book not found'));
  }, [id]);

  if (!book) {
    return <div style={{ padding: '48px', textAlign: 'center' }}>{error || 'Loading book details...'}</div>;
  }

  const gallery = [book.image, book.image1, book.image2, book.image3, book.image4, book.image5].filter(Boolean);
  const rentalFee = Number(book.rentalPrice) > 0 ? Number(book.rentalPrice) : Number(book.price);
  const depositAmount = Number(book.price);
  const totalAmount = mode === 'BUY' ? Number(book.price) * quantity : rentalFee + depositAmount;

  const expectedReturnDate = new Date();
  expectedReturnDate.setDate(expectedReturnDate.getDate() + 3 + Number(rentalDuration));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!form.transactionId.trim()) {
      setError('Please enter your UPI Transaction ID.');
      return;
    }
    if (!screenshot) {
      setError('Please upload your payment screenshot to verify the order.');
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      const fd = new FormData();
      fd.append('bookId', book.id);
      fd.append('orderType', mode);
      fd.append('quantity', mode === 'BUY' ? quantity : 1);
      if (mode === 'RENT') fd.append('rentalDuration', rentalDuration);
      fd.append('userName', form.userName);
      fd.append('address', form.address);
      fd.append('pincode', form.pincode);
      fd.append('city', form.city);
      fd.append('state', form.state);
      fd.append('transactionId', form.transactionId);
      if (screenshot) fd.append('paymentScreenshot', screenshot);

      await api.post('/orders', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  const upiId = import.meta.env.VITE_UPI_ID || 'your_merchant_upi_id@bank';
  const upiMerchantName = import.meta.env.VITE_UPI_MERCHANT_NAME || 'PageLoft';
  const upiUri = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(upiMerchantName)}&am=${totalAmount.toFixed(2)}&cu=INR`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUri)}&margin=15`;

  return (
    <div style={{ maxWidth: '1200px', margin: '24px auto', padding: '0 16px', boxSizing: 'border-box' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '28px', alignItems: 'start' }}>
        {/* Left: Images */}
        <div>
          <div style={{ background: '#fff', borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: 'var(--shadow-md)', height: '420px' }}>
            <img src={activeImage} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          {gallery.length > 1 && (
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px', overflowX: 'auto' }}>
              {gallery.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`Preview ${idx + 1}`}
                  onClick={() => setActiveImage(img)}
                  style={{
                    width: '68px',
                    height: '68px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    border: activeImage === img ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Order Form */}
        <div style={{ background: 'var(--glass-bg)', backdropFilter: 'var(--glass-blur)', padding: '28px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, padding: '4px 12px', borderRadius: '999px', background: 'var(--color-accent-light)', color: 'var(--color-primary-dark)' }}>
            {book.genre}
          </span>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '12px 0 4px', color: 'var(--color-primary-dark)' }}>{book.title}</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>by {book.author}</p>
          <p style={{ fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--text-body)', marginBottom: '20px' }}>{book.description}</p>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
            <button
              type="button"
              onClick={() => setMode('BUY')}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                border: mode === 'BUY' ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                background: mode === 'BUY' ? 'var(--color-primary)' : '#fff',
                color: mode === 'BUY' ? '#fff' : 'var(--text-dark)',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <ShoppingBag size={18} /> Buy (₹{book.price})
            </button>
            <button
              type="button"
              onClick={() => setMode('RENT')}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                border: mode === 'RENT' ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                background: mode === 'RENT' ? 'var(--color-accent)' : '#fff',
                color: 'var(--color-primary-dark)',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <BookOpen size={18} /> Rent (₹{rentalFee})
            </button>
          </div>

          {book.stock <= 0 ? (
            <div style={{ padding: '16px', background: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
              Currently Out of Stock
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {mode === 'BUY' ? (
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Quantity (Available: {book.stock})</label>
                  <input
                    type="number"
                    min={1}
                    max={book.stock}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(book.stock, Number(e.target.value))))}
                    style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', marginTop: '4px' }}
                  />
                </div>
              ) : (
                <div style={{ background: 'rgba(212, 163, 115, 0.15)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent)' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Rental Duration</label>
                  <select
                    value={rentalDuration}
                    onChange={(e) => setRentalDuration(Number(e.target.value))}
                    style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', marginTop: '4px', marginBottom: '10px' }}
                  >
                    <option value={7}>7 Days</option>
                    <option value={14}>14 Days</option>
                    <option value={30}>30 Days</option>
                  </select>
                  <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div>Rental Fee: <strong>₹{rentalFee}</strong></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <ShieldCheck size={15} color="var(--color-success)" /> Refundable Security Deposit: <strong>₹{depositAmount}</strong>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={15} color="var(--color-primary)" /> Expected Return Date: <strong>{expectedReturnDate.toISOString().split('T')[0]}</strong>
                    </div>
                  </div>
                </div>
              )}

              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-primary-dark)', padding: '8px 0' }}>
                Total Payable: ₹{totalAmount.toFixed(2)}
              </div>

              <input required placeholder="Full Name" value={form.userName} onChange={(e) => setForm({ ...form, userName: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
              <textarea required placeholder="Shipping Address" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '8px' }}>
                <input required placeholder="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
                <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
                <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
              </div>

              {/* UPI Deep Link & QR Payment Box */}
              <div style={{ background: '#fff', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px dashed var(--color-primary)', boxSizing: 'border-box' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '6px', color: 'var(--color-primary-dark)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <QrCode size={18} /> UPI / GPay Payment
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.5 }}>
                  Pay <strong>₹{totalAmount.toFixed(2)}</strong> to UPI ID: <strong>{upiId}</strong> using the button below or by scanning the QR code, then enter your Transaction ID and upload the screenshot.
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginBottom: '14px', padding: '12px', background: 'var(--color-bg, #F8F5F2)', borderRadius: 'var(--radius-sm)' }}>
                  <img
                    src={qrUrl}
                    alt="UPI Payment QR Code"
                    style={{ width: '180px', height: '180px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#fff' }}
                  />
                  <a
                    href={upiUri}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--color-accent, #D4A373)',
                      color: 'var(--color-primary-dark, #4E342E)',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      textDecoration: 'none',
                      boxSizing: 'border-box',
                    }}
                  >
                    <Smartphone size={16} /> Pay ₹{totalAmount.toFixed(2)} via UPI App
                  </a>
                </div>

                <input
                  required
                  placeholder="UPI Transaction ID *"
                  value={form.transactionId}
                  onChange={(e) => setForm({ ...form, transactionId: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', marginBottom: '10px' }}
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer', color: 'var(--color-primary)', fontWeight: 600 }}>
                  <Upload size={16} /> {screenshot ? screenshot.name : 'Upload Payment Screenshot *'}
                  <input type="file" accept="image/*" onChange={(e) => setScreenshot(e.target.files[0])} style={{ display: 'none' }} />
                </label>
              </div>

              {error && <div style={{ color: 'var(--color-danger)', fontSize: '0.85rem' }}>{error}</div>}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: 'var(--color-primary)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '1rem',
                  cursor: 'pointer',
                }}
              >
                {submitting ? 'Submitting Order...' : `Confirm ${mode === 'BUY' ? 'Purchase' : 'Book Rental'}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
