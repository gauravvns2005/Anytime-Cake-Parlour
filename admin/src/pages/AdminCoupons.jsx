import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiTrash2, FiTag } from 'react-icons/fi';
import AdminHeader from '../components/AdminHeader';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState(15);
  const [minOrderValue, setMinOrderValue] = useState(499);
  const [expiryDate, setExpiryDate] = useState('2027-12-31');

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = () => {
    axios.get('/api/coupons')
      .then(res => {
        if (res.data.success) setCoupons(res.data.coupons);
      });
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/coupons', {
        code: code.toUpperCase(),
        discountType,
        discountValue,
        minOrderValue,
        expiryDate
      });
      toast.success('Coupon created!');
      setCode('');
      fetchCoupons();
    } catch (err) {
      toast.error('Failed to create coupon');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete coupon?')) {
      await axios.delete(`/api/coupons/${id}`);
      toast.success('Coupon deleted');
      fetchCoupons();
    }
  };

  return (
    <div>
      <AdminHeader title="Coupon Management" />

      <div className="admin-content-area">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Active Parlour Coupons</h3>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min Order</th>
                  <th>Expiry Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map(c => (
                  <tr key={c._id}>
                    <td><strong style={{ color: 'var(--primary)' }}>{c.code}</strong></td>
                    <td>{c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}</td>
                    <td>₹{c.minOrderValue}</td>
                    <td>{new Date(c.expiryDate).toLocaleDateString()}</td>
                    <td>
                      <button onClick={() => handleDelete(c._id)} style={{ background: 'rgba(217, 83, 79, 0.15)', color: 'var(--danger)', padding: '6px 12px', borderRadius: '6px' }}><FiTrash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleCreateCoupon} style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)', height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '16px' }}>Create New Coupon</h3>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Coupon Code *</label>
              <input type="text" required placeholder="e.g. MONSOON20" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD', textTransform: 'uppercase' }} value={code} onChange={e => setCode(e.target.value)} />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Discount Type</label>
              <select style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={discountType} onChange={e => setDiscountType(e.target.value)}>
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Discount Value *</label>
              <input type="number" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={discountValue} onChange={e => setDiscountValue(e.target.value)} />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Minimum Order (₹)</label>
              <input type="number" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={minOrderValue} onChange={e => setMinOrderValue(e.target.value)} />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Expiry Date *</label>
              <input type="date" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={expiryDate} onChange={e => setExpiryDate(e.target.value)} />
            </div>

            <button type="submit" style={{ width: '100%', padding: '12px', background: 'var(--primary)', color: 'white', borderRadius: '8px', fontWeight: 600 }}>
              Create Coupon
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminCoupons;
