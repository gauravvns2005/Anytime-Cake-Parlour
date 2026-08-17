import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

axios.defaults.baseURL = 'http://localhost:5000';

export const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('anytimecake_admin');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('anytimecake_admin_token') || null);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  const loginAdmin = async (email, password) => {
    try {
      const res = await axios.post('/api/auth/admin-login', { email, password });
      if (res.data.success) {
        setAdmin(res.data.admin);
        setToken(res.data.token);
        localStorage.setItem('anytimecake_admin', JSON.stringify(res.data.admin));
        localStorage.setItem('anytimecake_admin_token', res.data.token);
        toast.success('Welcome back, Admin!');
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid Credentials');
      return false;
    }
  };

  const logoutAdmin = () => {
    setAdmin(null);
    setToken(null);
    localStorage.removeItem('anytimecake_admin');
    localStorage.removeItem('anytimecake_admin_token');
    toast.info('Admin logged out');
  };

  return (
    <AdminAuthContext.Provider value={{ admin, token, loginAdmin, logoutAdmin }}>
      {children}
    </AdminAuthContext.Provider>
  );
};
