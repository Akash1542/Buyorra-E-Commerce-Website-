import React, { useState } from 'react';

const SignUp = ({ onLogin }) => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch('http://localhost:3000/api/users/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      let data;
      try {
        data = await res.json();
      } catch {
        data = { message: await res.text() };
      }

      if (res.ok) {
        setMessage('Account created successfully!');
        setForm({ name: '', email: '', password: '' });
        // Do NOT log in automatically after signup
      } else {
        setMessage(data.message || 'Sign up failed');
      }
    } catch (err) {
      setMessage('Server error');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #232526 0%, #414345 100%)', color: '#fff', fontFamily: 'Segoe UI, Arial, sans-serif', padding: '2rem 0' }}>
      <div style={{ maxWidth: '400px', margin: '0 auto', background: 'linear-gradient(135deg, #333 0%, #222 100%)', borderRadius: '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)', padding: '2rem 2rem 1rem 2rem' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1.5rem', textAlign: 'center', color: '#27ae60' }}>Sign Up</h2>
        {message && <div style={{ textAlign: 'center', marginBottom: '1rem', color: message.includes('success') ? '#27ae60' : '#f44336', fontWeight: 600 }}>{message}</div>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ fontWeight: 600, fontSize: '1.1rem' }}>Name:</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '12px', marginTop: '8px', borderRadius: '8px', border: '1px solid #27ae60', fontSize: '1rem', background: '#222', color: '#fff' }}
            />
          </div>
          <div>
            <label style={{ fontWeight: 600, fontSize: '1.1rem' }}>Email:</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '12px', marginTop: '8px', borderRadius: '8px', border: '1px solid #27ae60', fontSize: '1rem', background: '#222', color: '#fff' }}
            />
          </div>
          <div>
            <label style={{ fontWeight: 600, fontSize: '1.1rem' }}>Password:</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '12px', marginTop: '8px', borderRadius: '8px', border: '1px solid #27ae60', fontSize: '1rem', background: '#222', color: '#fff' }}
            />
          </div>
          <button
            type="submit"
            style={{
              background: 'linear-gradient(90deg, #27ae60 0%, #2980b9 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '16px',
              cursor: 'pointer',
              padding: '16px 0',
              fontWeight: 'bold',
              fontSize: '1.2rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
              width: '100%',
              marginBottom: '1rem',
            }}
          >
            Sign Up
          </button>
        </form>
      </div>
    </div>
  );
};

export default SignUp;