import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiUser, FiSlash, FiTrash2, FiSearch } from 'react-icons/fi';
import AdminHeader from '../components/AdminHeader';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    setLoading(true);
    axios.get('/api/users/admin/all')
      .then(res => {
        if (res.data.success) setUsers(res.data.users);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleToggleBlock = async (userId) => {
    try {
      const res = await axios.put(`/api/users/admin/${userId}/toggle-block`);
      if (res.data.success) {
        toast.info(`User ${res.data.user.isBlocked ? 'blocked' : 'unblocked'}`);
        fetchUsers();
      }
    } catch (err) {
      toast.error('Failed to toggle block status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this customer account?')) {
      try {
        await axios.delete(`/api/users/admin/${userId}`);
        toast.success('User deleted');
        fetchUsers();
      } catch (err) {
        toast.error('Failed to delete user');
      }
    }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <AdminHeader title="User Control & Management" />

      <div className="admin-content-area">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ position: 'relative', width: '320px' }}>
            <input
              type="text"
              placeholder="Search customers by name or email..."
              style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <FiSearch style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-gray)' }} />
          </div>

          <span style={{ fontSize: '0.9rem', color: 'var(--text-gray)' }}>Total Registered: <strong>{users.length}</strong></span>
        </div>

        {loading ? (
          <p>Loading users...</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img src={u.avatar} alt={u.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                      <strong>{u.name}</strong>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>{u.phone || 'N/A'}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-pill ${u.isBlocked ? 'status-danger' : 'status-success'}`}>
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleToggleBlock(u._id)}
                        style={{ background: u.isBlocked ? 'rgba(46, 139, 87, 0.15)' : 'rgba(244, 197, 66, 0.2)', color: u.isBlocked ? 'var(--success)' : '#B5880F', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600 }}
                      >
                        {u.isBlocked ? 'Unblock' : 'Block Access'}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        style={{ background: 'rgba(217, 83, 79, 0.15)', color: 'var(--danger)', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem' }}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
