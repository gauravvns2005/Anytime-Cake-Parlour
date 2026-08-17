import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCakeCandles } from 'react-icons/fa6';
import { AdminAuthContext } from '../context/AdminAuthContext';

const AdminLogin = () => {
  const [email, setEmail] = useState('gauravlpu2005@gmail.com');
  const [password, setPassword] = useState('gaurav2005');
  const [loading, setLoading] = useState(false);
  const { loginAdmin } = useContext(AdminAuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const success = await loginAdmin(email, password);
    setLoading(false);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1E1715' }}>
      <div style={{ background: 'white', width: '100%', maxWidth: '400px', padding: '40px', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', textAlign: 'center' }}>
        <FaCakeCandles style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '12px' }} />
        <h2 style={{ fontSize: '1.8rem', color: 'var(--secondary)', marginBottom: '4px' }}>Admin Control</h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-gray)', marginBottom: '24px' }}>Anytime Cake Parlour Portal</p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Admin Email</label>
            <input
              type="email"
              required
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #DDD', outline: 'none' }}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Password</label>
            <input
              type="password"
              required
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #DDD', outline: 'none' }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: '14px', borderRadius: '8px', background: 'var(--primary)', color: 'white', fontWeight: 600, fontSize: '0.95rem' }}
          >
            {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <p style={{ marginTop: '20px', fontSize: '0.75rem', color: '#888' }}>
          Credentials: <strong>gauravlpu2005@gmail.com</strong> / <strong>gaurav2005</strong>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
