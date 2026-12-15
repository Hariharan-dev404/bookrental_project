import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function AuthPages({ initialTab = 'login' }) {
  const [tab, setTab] = useState(initialTab); // 'login' | 'register' | 'forgot' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(email, password);
      navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/profile');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(name, email, password);
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      setTab('reset');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.post('/auth/reset-password', { email, otp, newPassword: password });
      setMessage(res.data.message);
      setTab('login');
    } catch (err) {
      setError(err.response?.data?.error || 'Password reset failed');
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '48px auto', padding: '0 20px' }}>
      <div style={{ background: 'var(--glass-bg)', backdropFilter: 'var(--glass-blur)', padding: '32px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <img src="/pageloft-logo.png" alt="PageLoft" style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#fff', objectFit: 'contain', marginBottom: '8px' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>
            {tab === 'login' && 'Sign In to PageLoft'}
            {tab === 'register' && 'Create PageLoft Account'}
            {tab === 'forgot' && 'Forgot Password'}
            {tab === 'reset' && 'Reset Password'}
          </h2>
        </div>

        {message && <div style={{ padding: '10px', background: 'var(--color-success-bg)', color: 'var(--color-success)', borderRadius: 'var(--radius-sm)', marginBottom: '12px', fontSize: '0.85rem' }}>{message}</div>}
        {error && <div style={{ padding: '10px', background: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: 'var(--radius-sm)', marginBottom: '12px', fontSize: '0.85rem' }}>{error}</div>}

        {tab === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input type="text" required placeholder="Username or Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
            <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
            <button type="submit" style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Login</button>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginTop: '8px' }}>
              <button type="button" onClick={() => setTab('register')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer' }}>Create Account</button>
              <button type="button" onClick={() => setTab('forgot')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>Forgot Password?</button>
            </div>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input type="text" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
            <input type="text" required placeholder="Username or Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
            <input type="password" required placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
            <button type="submit" style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Register</button>
            <button type="button" onClick={() => setTab('login')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: '0.85rem' }}>Already have an account? Login</button>
          </form>
        )}

        {tab === 'forgot' && (
          <form onSubmit={handleForgot} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input type="email" required placeholder="Enter your registered email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
            <button type="submit" style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Send OTP</button>
            <button type="button" onClick={() => setTab('login')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem' }}>Back to Login</button>
          </form>
        )}

        {tab === 'reset' && (
          <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input type="text" required placeholder="6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
            <input type="password" required placeholder="New Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />
            <button type="submit" style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Reset Password</button>
          </form>
        )}
      </div>
    </div>
  );
}
