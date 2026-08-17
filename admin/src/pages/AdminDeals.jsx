import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiTrash2, FiEdit, FiUploadCloud, FiLink, FiImage, FiCheck, FiX } from 'react-icons/fi';
import AdminHeader from '../components/AdminHeader';

const AdminDeals = () => {
  const [deals, setDeals] = useState([]);
  const [editingDealId, setEditingDealId] = useState(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [uploadMode, setUploadMode] = useState('file'); 
  const [code, setCode] = useState('');
  const [endDate, setEndDate] = useState('2027-12-31');

  useEffect(() => {
    fetchDeals();
  }, []);

  const fetchDeals = () => {
    axios.get('/api/deals').then(res => {
      if (res.data.success) setDeals(res.data.deals);
    });
  };

  const resetForm = () => {
    setEditingDealId(null);
    setTitle('');
    setSubtitle('');
    setCode('');
    setBannerImage('');
    setImagePreview('');
    setEndDate('2027-12-31');
    setUploadMode('file');
  };

  const handleEditClick = (deal) => {
    setEditingDealId(deal._id);
    setTitle(deal.title || '');
    setSubtitle(deal.subtitle || '');
    setBannerImage(deal.bannerImage || '');
    setImagePreview(deal.bannerImage || '');
    setCode(deal.code || '');
    setEndDate(deal.endDate ? deal.endDate.split('T')[0] : '2027-12-31');
    setUploadMode('url');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        return toast.error('Image size should be under 5MB');
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerImage(reader.result);
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setBannerImage(url);
    setImagePreview(url);
  };

  const handleSaveDeal = async (e) => {
    e.preventDefault();
    if (!bannerImage) {
      return toast.error('Please provide a banner image via File Upload or URL');
    }

    try {
      const payload = {
        title,
        subtitle,
        bannerImage: bannerImage || 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&q=80&w=1200',
        code,
        endDate
      };

      if (editingDealId) {
        await axios.put(`/api/deals/${editingDealId}`, payload);
        toast.success('Offer banner updated successfully!');
      } else {
        await axios.post('/api/deals', payload);
        toast.success('Offer banner published successfully!');
      }

      resetForm();
      fetchDeals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save deal banner');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete deal banner?')) {
      await axios.delete(`/api/deals/${id}`);
      toast.success('Deal banner deleted');
      if (editingDealId === id) resetForm();
      fetchDeals();
    }
  };

  return (
    <div>
      <AdminHeader title="Deals & Offer Banner Management" />

      <div className="admin-content-area">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '30px' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'var(--secondary)' }}>
              Active Promotional Banners ({deals.length})
            </h3>
            {deals.length === 0 ? (
              <p style={{ color: 'var(--text-gray)' }}>No offer banners published yet.</p>
            ) : (
              deals.map(d => (
                <div key={d._id} style={{ background: 'white', border: editingDealId === d._id ? '2px solid var(--primary)' : '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
                  <img src={d.bannerImage} alt={d.title} style={{ width: '130px', height: '85px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
                  <div style={{ flex: 1 }}>
                    <h4 style={{ color: 'var(--secondary)', marginBottom: '4px' }}>{d.title}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-gray)', marginBottom: '6px' }}>{d.subtitle}</p>
                    {d.code && <span className="status-pill status-success">Code: {d.code}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleEditClick(d)}
                      style={{ background: 'rgba(232, 93, 117, 0.12)', color: 'var(--primary)', padding: '8px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, fontSize: '0.8rem' }}
                      title="Edit Banner"
                    >
                      <FiEdit /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(d._id)}
                      style={{ background: 'rgba(217, 83, 79, 0.15)', color: 'var(--danger)', padding: '8px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer' }}
                      title="Delete Banner"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSaveDeal} style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)', height: 'fit-content' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', margin: 0 }}>
                {editingDealId ? 'Edit Offer Banner' : 'Create Offer Banner'}
              </h3>
              {editingDealId && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={{ background: 'none', border: 'none', color: 'var(--text-gray)', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <FiX /> Cancel Edit
                </button>
              )}
            </div>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Banner Title *</label>
              <input type="text" required placeholder="Monsoon Special Offer" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={title} onChange={e => setTitle(e.target.value)} />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Subtitle / Description</label>
              <textarea rows={2} placeholder="Flat 20% OFF on Dark Chocolate Masterpieces" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={subtitle} onChange={e => setSubtitle(e.target.value)} />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
                Banner Image *
              </label>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <button
                  type="button"
                  onClick={() => setUploadMode('file')}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    background: uploadMode === 'file' ? 'var(--primary)' : '#f8f9fa',
                    color: uploadMode === 'file' ? 'white' : 'var(--secondary)',
                    fontWeight: 600,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <FiUploadCloud /> Upload Image File
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode('url')}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    background: uploadMode === 'url' ? 'var(--primary)' : '#f8f9fa',
                    color: uploadMode === 'url' ? 'white' : 'var(--secondary)',
                    fontWeight: 600,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <FiLink /> Paste Image URL
                </button>
              </div>

              {uploadMode === 'file' ? (
                <div style={{ border: '2px dashed var(--border-color)', borderRadius: '8px', padding: '16px', textAlign: 'center', background: '#FAFAFA' }}>
                  <input
                    type="file"
                    accept="image/*"
                    id="banner-file-input"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                  <label htmlFor="banner-file-input" style={{ cursor: 'pointer', display: 'block' }}>
                    <FiUploadCloud size={28} color="var(--primary)" style={{ marginBottom: '6px' }} />
                    <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--secondary)' }}>
                      Click to Browse Image File
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-gray)' }}>PNG, JPG, WEBP up to 5MB</span>
                  </label>
                </div>
              ) : (
                <div>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }}
                    value={bannerImage}
                    onChange={handleUrlChange}
                  />
                </div>
              )}

              {imagePreview && (
                <div style={{ marginTop: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px', background: '#FAF5F2' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary)', display: 'block', marginBottom: '4px' }}>
                    PREVIEW THUMBNAIL:
                  </span>
                  <img
                    src={imagePreview}
                    alt="Banner Preview"
                    style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                  />
                </div>
              )}
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Promo Code (Optional)</label>
              <input type="text" placeholder="FREEDOM15" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD', textTransform: 'uppercase' }} value={code} onChange={e => setCode(e.target.value.toUpperCase())} />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Countdown End Date *</label>
              <input type="date" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>

            <button type="submit" style={{ width: '100%', padding: '12px', background: 'var(--primary)', color: 'white', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer' }}>
              {editingDealId ? 'Update Offer Banner' : 'Publish Offer Banner'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminDeals;
