import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, BookOpen } from 'lucide-react';

export default function BookCard({ book }) {
  const rentalPrice = Number(book.rentalPrice) > 0 ? book.rentalPrice : book.price;
  const inStock = book.stock > 0;

  return (
    <div
      style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'var(--glass-blur)',
        border: 'var(--glass-border)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      <Link to={`/book/${book.id}`} style={{ display: 'block', height: '240px', overflow: 'hidden', background: '#efe8e1' }}>
        <img
          src={book.image || '/pageloft-logo.png'}
          alt={book.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </Link>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1, gap: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              padding: '2px 10px',
              borderRadius: '999px',
              background: 'var(--color-accent-light)',
              color: 'var(--color-primary-dark)',
            }}
          >
            {book.genre}
          </span>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              padding: '2px 10px',
              borderRadius: '999px',
              background: inStock ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
              color: inStock ? 'var(--color-success)' : 'var(--color-danger)',
            }}
          >
            {inStock ? `${book.stock} in stock` : 'Out of Stock'}
          </span>
        </div>

        <Link to={`/book/${book.id}`} style={{ textDecoration: 'none', color: 'var(--text-dark)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '4px 0 0' }}>{book.title}</h3>
        </Link>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>by {book.author}</p>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid var(--border-color)' }}>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Buy Price</div>
            <div style={{ fontWeight: 700, color: 'var(--color-primary-dark)' }}>₹{book.price}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Rental Fee</div>
            <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>₹{rentalPrice}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '12px' }}>
          <Link
            to={`/book/${book.id}?mode=buy`}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--color-primary)',
              color: '#fff',
              textDecoration: 'none',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            <ShoppingBag size={15} /> Buy
          </Link>
          <Link
            to={`/book/${book.id}?mode=rent`}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--color-accent)',
              color: 'var(--color-primary-dark)',
              textDecoration: 'none',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            <BookOpen size={15} /> Rent
          </Link>
        </div>
      </div>
    </div>
  );
}
