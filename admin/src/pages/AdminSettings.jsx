import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiSave } from 'react-icons/fi';
import AdminHeader from '../components/AdminHeader';

const AdminSettings = () => {
  const [storeName, setStoreName] = useState('Anytime Cake Parlour');
  const [address, setAddress] = useState('Kanchanpur BLW Varanasi, Uttar Pradesh - 221004');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [email, setEmail] = useState('orders@anytimecake.com');
  const [openingHours, setOpeningHours] = useState('Mon - Sun: 09:00 AM - 09:00 PM');
  const [deliveryFee, setDeliveryFee] = useState(49);
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState(999);
  const [instagram, setInstagram] = useState('https://instagram.com/anytimecake');
  const [facebook, setFacebook] = useState('https://facebook.com/anytimecake');

  useEffect(() => {
    axios.get('/api/settings').then(res => {
      if (res.data.success && res.data.settings) {
        const s = res.data.settings;
        setStoreName(s.storeName || '');
        setAddress(s.address || '');
        setPhone(s.phone || '');
        setEmail(s.email || '');
        setOpeningHours(s.openingHours || '');
        setDeliveryFee(s.deliveryFee || 49);
        setFreeDeliveryThreshold(s.freeDeliveryThreshold || 999);
        if (s.socialLinks) {
          setInstagram(s.socialLinks.instagram || '');
          setFacebook(s.socialLinks.facebook || '');
        }
      }
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await axios.put('/api/settings/admin', {
        storeName,
        address,
        phone,
        email,
        openingHours,
        deliveryFee,
        freeDeliveryThreshold,
        socialLinks: { instagram, facebook }
      });
      toast.success('Store Settings saved!');
    } catch (err) {
      toast.error('Failed to save settings');
    }
  };

  return (
    <div>
      <AdminHeader title="Store Settings & Configuration" />

      <div className="admin-content-area">
        <form onSubmit={handleSave} style={{ background: 'white', padding: '30px', borderRadius: '12px', border: '1px solid var(--border-color)', maxWidth: '700px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--secondary)' }}>Parlour Profile</h3>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Store Name</label>
            <input type="text" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={storeName} onChange={e => setStoreName(e.target.value)} />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Parlour Address</label>
            <textarea rows={2} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={address} onChange={e => setAddress(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Store Phone / WhatsApp</label>
              <input type="text" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={phone} onChange={e => setPhone(e.target.value)} />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Official Support Email</label>
              <input type="email" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Opening Hours</label>
            <input type="text" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={openingHours} onChange={e => setOpeningHours(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Standard Delivery Fee (₹)</label>
              <input type="number" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={deliveryFee} onChange={e => setDeliveryFee(e.target.value)} />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Free Delivery Threshold (₹)</label>
              <input type="number" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={freeDeliveryThreshold} onChange={e => setFreeDeliveryThreshold(e.target.value)} />
            </div>
          </div>

          <button type="submit" style={{ background: 'var(--primary)', color: 'white', padding: '12px 24px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiSave /> Save Store Settings
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminSettings;
