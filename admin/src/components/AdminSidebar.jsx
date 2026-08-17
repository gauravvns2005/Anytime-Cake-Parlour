import React, { useState, useEffect, useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  FiGrid, FiDisc, FiFolder, FiShoppingBag,
  FiTag, FiAward, FiUsers, FiStar, FiMessageSquare,
  FiSettings, FiLogOut, FiUser
} from 'react-icons/fi';
import { FaCakeCandles } from 'react-icons/fa6';
import { AdminAuthContext } from '../context/AdminAuthContext';

const AdminSidebar = () => {
  const { admin, logoutAdmin } = useContext(AdminAuthContext);
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Connect to Socket server
    const socket = io('http://localhost:5000', { transports: ['websocket', 'polling'] });

    socket.on('admin_new_message', (msg) => {
      // If customer sent a message and admin is NOT currently on /chat page
      if (msg.sender === 'customer' && window.location.pathname !== '/chat') {
        setUnreadCount(prev => prev + 1);
      }
    });

    return () => socket.disconnect();
  }, []);

  // When admin navigates to /chat, reset unread badge count to 0
  useEffect(() => {
    if (location.pathname === '/chat') {
      setUnreadCount(0);
    }
  }, [location.pathname]);

  return (
    <aside className="admin-sidebar-wrapper">
      {/* BRANDING HEADER */}
      <div className="sidebar-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="sidebar-logo-icon">
            <FaCakeCandles size={22} color="var(--primary)" />
          </div>
          <div>
            <h2 className="sidebar-brand-title">Anytime Cake</h2>
            <span className="sidebar-brand-subtitle">PÂTISSERIE CONTROL CENTER</span>
          </div>
        </div>
      </div>

      {/* NAVIGATION ITEMS */}
      <div className="sidebar-nav-container">
        <div className="sidebar-group-title">MAIN</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/" end className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiGrid className="nav-icon" />
              <span>Dashboard</span>
            </NavLink>
          </li>
        </ul>

        <div className="sidebar-group-title">CATALOG & WORKFLOW</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/cakes" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiDisc className="nav-icon" />
              <span>Cake Management</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/categories" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiFolder className="nav-icon" />
              <span>Categories</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/orders" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiShoppingBag className="nav-icon" />
              <span>Order Workflow</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/custom-requests" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FaCakeCandles className="nav-icon" />
              <span>Custom Requests</span>
            </NavLink>
          </li>
        </ul>

        <div className="sidebar-group-title">MARKETING & PROMOS</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/coupons" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiTag className="nav-icon" />
              <span>Coupons</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/deals" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiAward className="nav-icon" />
              <span>Offer Banners</span>
            </NavLink>
          </li>
        </ul>

        <div className="sidebar-group-title">CUSTOMER & ENGAGEMENT</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/users" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiUsers className="nav-icon" />
              <span>User Control</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/reviews" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiStar className="nav-icon" />
              <span>Review Moderation</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/chat" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiMessageSquare className="nav-icon" />
              <span style={{ flex: 1 }}>Live Support Chat</span>
              {unreadCount > 0 && (
                <span className="sidebar-unread-badge">
                  {unreadCount} NEW
                </span>
              )}
            </NavLink>
          </li>
        </ul>

        <div className="sidebar-group-title">SYSTEM</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/settings" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <FiSettings className="nav-icon" />
              <span>Store Settings</span>
            </NavLink>
          </li>
        </ul>
      </div>

      {/* FOOTER ADMIN USER PROFILE & LOGOUT */}
      <div className="sidebar-user-footer">
        <div className="sidebar-admin-info">
          <div className="sidebar-admin-avatar">
            <FiUser size={18} />
          </div>
          <div className="sidebar-admin-text">
            <strong>{admin ? admin.username : 'Super Admin'}</strong>
            <span>{admin ? admin.role : 'System Manager'}</span>
          </div>
        </div>

        <button onClick={logoutAdmin} className="sidebar-logout-btn" title="Logout Admin Session">
          <FiLogOut /> <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
