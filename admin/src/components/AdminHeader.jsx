import React, { useContext } from 'react';
import { FiUser, FiBell, FiShield, FiCheckCircle } from 'react-icons/fi';
import { AdminAuthContext } from '../context/AdminAuthContext';

const AdminHeader = ({ title = 'Dashboard' }) => {
  const { admin } = useContext(AdminAuthContext);

  return (
    <header className="admin-header-bar">
      <div className="admin-header-left">
        <h2 className="admin-header-title">{title}</h2>
        <span className="admin-status-badge">
          <FiCheckCircle size={12} color="#28A745" /> Live Server Online
        </span>
      </div>

      <div className="admin-header-right">
        <div className="admin-user-pill">
          <div className="admin-avatar-box">
            <FiUser size={16} />
            <span className="online-dot" />
          </div>
          <div className="admin-user-details">
            <strong className="admin-username">{admin ? admin.username : 'Super Admin'}</strong>
            <span className="admin-role-tag">{admin ? admin.role : 'System Manager'}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
