import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, ShoppingBag, ShieldCheck } from 'lucide-react';
import api from '../api/axios';
import BookCard from '../components/BookCard';

export default function Home() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/books', { params: { search: search || undefined } })
      .then((res) => setBooks(res.data))
      .catch(() => setBooks([]))
      .finally(() => setLoading(false));
  }, [search]);

  const genres = ['Fiction', 'Romance', 'Fantasy', 'Education', 'Others'];

  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #4E342E 0%, #6D4C41 60%, #8D6E63 100%)',
          color: '#fff',
          padding: '64px 24px',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <img
            src="/pageloft-logo.png"
            alt="PageLoft"
            style={{ width: '84px', height: '84px', borderRadius: '50%', background: '#fff', objectFit: 'contain', marginBottom: '16px', padding: '4px' }}
          />
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '12px' }}>
            Welcome to PageLoft
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--color-accent-light)', marginBottom: '28px' }}>
            Read • Buy • Rent — Discover your next favorite book. Purchase permanently or rent with a 100% refundable security deposit.
          </p>

          <div
            style={{
              maxWidth: '560px',
              margin: '0 auto 24px',
              display: 'flex',
              alignItems: 'center',
              background: '#fff',
              borderRadius: '999px',
              padding: '6px 16px',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <Search size={20} color="var(--color-primary)" />
            <input
              type="text"
              placeholder="Search books by title or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                padding: '10px 12px',
                fontSize: '0.95rem',
                color: 'var(--text-dark)',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
            {genres.map((g) => (
              <Link
                key={g}
                to={`/books/${g}`}
                style={{
                  padding: '8px 18px',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.16)',
                  color: '#fff',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  fontWeight: 500,
                  border: '1px solid rgba(255,255,255,0.25)',
                }}
              >
                {g}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section style={{ maxWidth: '1280px', margin: '32px auto 0', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          <div style={{ background: 'var(--glass-bg)', padding: '20px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <ShoppingBag size={28} color="var(--color-primary)" />
            <div>
              <div style={{ fontWeight: 700 }}>Buy Permanently</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Own your favorite editions forever</div>
            </div>
          </div>
          <div style={{ background: 'var(--glass-bg)', padding: '20px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <BookOpen size={28} color="var(--color-primary)" />
            <div>
              <div style={{ fontWeight: 700 }}>Flexible Book Rental</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Rent for 7, 14, or 30 days</div>
            </div>
          </div>
          <div style={{ background: 'var(--glass-bg)', padding: '20px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <ShieldCheck size={28} color="var(--color-primary)" />
            <div>
              <div style={{ fontWeight: 700 }}>Refundable Deposit</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>100% deposit refunded on return</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section style={{ maxWidth: '1280px', margin: '40px auto', padding: '0 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>
            {search ? `Search Results for "${search}"` : 'Available Books'}
          </h2>
          <Link to="/books" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>
            View All →
          </Link>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading books...</p>
        ) : books.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', background: 'var(--glass-bg)', borderRadius: 'var(--radius-md)' }}>
            <p style={{ color: 'var(--text-muted)' }}>No books found. Admin can add books from the Admin Dashboard.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '24px' }}>
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
