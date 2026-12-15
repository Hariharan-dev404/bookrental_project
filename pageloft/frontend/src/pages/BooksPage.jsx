import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../api/axios';
import BookCard from '../components/BookCard';

export default function BooksPage() {
  const { genre } = useParams();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/books', {
      params: {
        genre: genre || undefined,
        search: search || undefined,
        inStockOnly,
      },
    })
      .then((res) => setBooks(res.data))
      .catch(() => setBooks([]))
      .finally(() => setLoading(false));
  }, [genre, search, inStockOnly]);

  return (
    <div style={{ maxWidth: '1280px', margin: '32px auto', padding: '0 24px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>
          {genre ? `${genre} Books` : 'Complete Book Catalog'}
        </h1>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '6px 12px' }}>
            <Search size={18} color="var(--color-primary)" />
            <input
              type="text"
              placeholder="Search title or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ border: 'none', outline: 'none', padding: '6px 8px', fontSize: '0.9rem' }}
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
            In Stock Only
          </label>
        </div>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', padding: '48px' }}>Loading catalog...</p>
      ) : books.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px', background: 'var(--glass-bg)', borderRadius: 'var(--radius-md)' }}>
          No books match your filters.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '24px' }}>
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
