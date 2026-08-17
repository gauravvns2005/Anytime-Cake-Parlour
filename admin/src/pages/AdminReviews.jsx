import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiEyeOff, FiEye, FiTrash2 } from 'react-icons/fi';
import { FaStar } from 'react-icons/fa';
import AdminHeader from '../components/AdminHeader';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = () => {
    setLoading(true);
    axios.get('/api/reviews/admin/all')
      .then(res => {
        if (res.data.success) setReviews(res.data.reviews);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleToggleHide = async (id) => {
    try {
      const res = await axios.put(`/api/reviews/admin/${id}/toggle-hide`);
      if (res.data.success) {
        toast.info(`Review ${res.data.review.isHidden ? 'hidden' : 'visible'}`);
        fetchReviews();
      }
    } catch (err) {
      toast.error('Failed to toggle review visibility');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete review?')) {
      await axios.delete(`/api/reviews/admin/${id}`);
      toast.success('Review deleted');
      fetchReviews();
    }
  };

  return (
    <div>
      <AdminHeader title="Review Moderation Desk" />

      <div className="admin-content-area">
        <p style={{ color: 'var(--text-gray)', marginBottom: '20px' }}>Moderate customer cake reviews, toggle visibility on storefront, or delete inappropriate feedback.</p>

        {loading ? (
          <p>Loading reviews...</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Cake</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map(r => (
                <tr key={r._id}>
                  <td><strong>{r.userName}</strong></td>
                  <td>{r.cake?.name || 'Cake Item'}</td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#F4C542', fontWeight: 600 }}>
                      <FaStar /> {r.rating}
                    </span>
                  </td>
                  <td style={{ maxWidth: '300px' }}>{r.comment}</td>
                  <td>
                    <span className={`status-pill ${r.isHidden ? 'status-danger' : 'status-success'}`}>
                      {r.isHidden ? 'Hidden' : 'Visible'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleToggleHide(r._id)}
                        style={{ background: '#E2E3E5', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600 }}
                      >
                        {r.isHidden ? <><FiEye /> Show</> : <><FiEyeOff /> Hide</>}
                      </button>
                      <button
                        onClick={() => handleDelete(r._id)}
                        style={{ background: 'rgba(217, 83, 79, 0.15)', color: 'var(--danger)', padding: '6px 12px', borderRadius: '6px' }}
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

export default AdminReviews;
