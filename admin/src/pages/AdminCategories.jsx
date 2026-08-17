import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit, FiTrash2, FiX } from 'react-icons/fi';
import AdminHeader from '../components/AdminHeader';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(1);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = () => {
    axios.get('/api/categories/admin/all')
      .then(res => {
        if (res.data.success) setCategories(res.data.categories);
      });
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setImage('https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&q=80&w=800');
    setDescription('');
    setSortOrder(categories.length + 1);
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setName(cat.name);
    setImage(cat.image);
    setDescription(cat.description || '');
    setSortOrder(cat.sortOrder || 1);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await axios.put(`/api/categories/${editingCategory._id}`, { name, image, description, sortOrder });
        toast.success('Category updated!');
      } else {
        await axios.post('/api/categories', { name, image, description, sortOrder });
        toast.success('Category created!');
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      toast.error('Failed to save category');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this category?')) {
      try {
        await axios.delete(`/api/categories/${id}`);
        toast.success('Category deleted');
        fetchCategories();
      } catch (err) {
        toast.error('Failed to delete category');
      }
    }
  };

  return (
    <div>
      <AdminHeader title="Category Management" />

      <div className="admin-content-area">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
          <p style={{ color: 'var(--text-gray)' }}>Manage cake categories, thumbnail images, and display order.</p>
          <button onClick={openCreateModal} style={{ background: 'var(--primary)', color: 'white', padding: '12px 20px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiPlus /> Create Category
          </button>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Category Name</th>
              <th>Description</th>
              <th>Sort Order</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(c => (
              <tr key={c._id}>
                <td><img src={c.image} alt={c.name} style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }} /></td>
                <td><strong>{c.name}</strong></td>
                <td>{c.description}</td>
                <td>{c.sortOrder}</td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => openEditModal(c)} style={{ background: '#E2E3E5', padding: '6px 12px', borderRadius: '6px' }}><FiEdit /></button>
                    <button onClick={() => handleDelete(c._id)} style={{ background: 'rgba(217, 83, 79, 0.15)', color: 'var(--danger)', padding: '6px 12px', borderRadius: '6px' }}><FiTrash2 /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3>{editingCategory ? 'Edit Category' : 'Create Category'}</h3>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none' }}><FiX size={22} /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Category Name *</label>
                <input type="text" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Image URL *</label>
                <input type="text" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={image} onChange={e => setImage(e.target.value)} />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Description</label>
                <textarea rows={2} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={description} onChange={e => setDescription(e.target.value)} />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Sort Priority Order</label>
                <input type="number" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={sortOrder} onChange={e => setSortOrder(e.target.value)} />
              </div>
              <button type="submit" style={{ width: '100%', padding: '14px', borderRadius: '8px', background: 'var(--primary)', color: 'white', fontWeight: 600 }}>
                Save Category
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
