import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit, FiTrash2, FiX, FiCheck } from 'react-icons/fi';
import AdminHeader from '../components/AdminHeader';

const AdminCakes = () => {
  const [cakes, setCakes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCake, setEditingCake] = useState(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price05, setPrice05] = useState(499);
  const [price1KG, setPrice1KG] = useState(899);
  const [price2KG, setPrice2KG] = useState(1599);
  const [price3KG, setPrice3KG] = useState(2299);

  const [discount, setDiscount] = useState(10);
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState(50);
  const [flavors, setFlavors] = useState('Chocolate, Vanilla');
  const [ingredients, setIngredients] = useState('Belgian Cocoa, Flour, Vanilla');
  const [imagesInput, setImagesInput] = useState('');
  const [imageFiles, setImageFiles] = useState([]);

  const [isFeatured, setIsFeatured] = useState(false);
  const [isPopular, setIsPopular] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [showOnHomepage, setShowOnHomepage] = useState(true);

  useEffect(() => {
    fetchCakes();
    axios.get('/api/categories').then(res => {
      if (res.data.success) {
        setCategories(res.data.categories);
        if (res.data.categories.length > 0) setCategory(res.data.categories[0]._id);
      }
    });
  }, []);

  const fetchCakes = () => {
    setLoading(true);
    const token = localStorage.getItem('anytimecake_admin_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    axios.get('/api/cakes/admin/all', { headers })
      .then(res => {
        if (res.data.success) setCakes(res.data.cakes);
      })
      .catch(err => {
        console.warn('Admin route 401/error, falling back to public cakes api', err);
        axios.get('/api/cakes?limit=100')
          .then(res => {
            if (res.data.success) setCakes(res.data.cakes);
          })
          .catch(e => console.error(e));
      })
      .finally(() => setLoading(false));
  };

  const openCreateModal = () => {
    setEditingCake(null);
    setName('');
    setDescription('');
    setPrice05(499);
    setPrice1KG(899);
    setPrice2KG(1599);
    setPrice3KG(2299);
    setDiscount(0);
    setFlavors('Chocolate, Vanilla');
    setIngredients('Belgian Cocoa, Flour');
    setImagesInput('');
    setImageFiles([]);
    setIsFeatured(false);
    setIsPopular(false);
    setIsNewArrival(true);
    setIsBestSeller(false);
    setIsTrending(false);
    setShowOnHomepage(true);
    setModalOpen(true);
  };

  const openEditModal = (cake) => {
    setEditingCake(cake);
    setName(cake.name);
    setDescription(cake.description);
    const p1 = cake.price || 899;
    const opt05 = cake.weightOptions?.find(w => w.weight === '0.5 KG');
    const opt1KG = cake.weightOptions?.find(w => w.weight === '1 KG');
    const opt2KG = cake.weightOptions?.find(w => w.weight === '2 KG');
    const opt3KG = cake.weightOptions?.find(w => w.weight === '3 KG');

    setPrice05(opt05 ? (opt05.price || (p1 + (opt05.priceModifier || 0))) : Math.round(p1 * 0.6));
    setPrice1KG(opt1KG ? (opt1KG.price || p1) : p1);
    setPrice2KG(opt2KG ? (opt2KG.price || (p1 + (opt2KG.priceModifier || 0))) : Math.round(p1 * 1.8));
    setPrice3KG(opt3KG ? (opt3KG.price || (p1 + (opt3KG.priceModifier || 0))) : Math.round(p1 * 2.6));

    setDiscount(cake.discount || 0);
    setCategory(cake.category?._id || categories[0]?._id);
    setStock(cake.stock || 50);
    setFlavors(cake.flavors?.join(', ') || '');
    setIngredients(cake.ingredients?.join(', ') || '');
    setImagesInput(cake.images?.join(', ') || '');
    setImageFiles([]);
    setIsFeatured(cake.isFeatured || false);
    setIsPopular(cake.isPopular || false);
    setIsNewArrival(cake.isNewArrival || false);
    setIsBestSeller(cake.isBestSeller || false);
    setIsTrending(cake.isTrending || false);
    setShowOnHomepage(cake.showOnHomepage !== false);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || name.trim().length < 3) {
      return toast.error('Please enter a valid cake name (at least 3 characters)');
    }
    if (!price1KG || Number(price1KG) <= 0) {
      return toast.error('Please enter a valid positive price amount');
    }
    if (stock === undefined || stock === '' || Number(stock) < 0) {
      return toast.error('Please enter a valid stock quantity (0 or greater)');
    }
    if (!category) {
      return toast.error('Please select a category for this cake');
    }

    const weightOpts = [
      { weight: '0.5 KG', price: Number(price05), priceModifier: Number(price05) - Number(price1KG) },
      { weight: '1 KG', price: Number(price1KG), priceModifier: 0 },
      { weight: '2 KG', price: Number(price2KG), priceModifier: Number(price2KG) - Number(price1KG) },
      { weight: '3 KG', price: Number(price3KG), priceModifier: Number(price3KG) - Number(price1KG) }
    ];

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price1KG);
    formData.append('discount', discount);
    formData.append('category', category);
    formData.append('stock', stock);
    formData.append('weightOptions', JSON.stringify(weightOpts));
    formData.append('flavors', JSON.stringify(flavors.split(',').map(s => s.trim())));
    formData.append('ingredients', JSON.stringify(ingredients.split(',').map(s => s.trim())));
    formData.append('isFeatured', isFeatured);
    formData.append('isPopular', isPopular);
    formData.append('isNewArrival', isNewArrival);
    formData.append('isBestSeller', isBestSeller);
    formData.append('isTrending', isTrending);
    formData.append('showOnHomepage', showOnHomepage);

    if (imageFiles.length > 0) {
      for (const file of imageFiles) {
        formData.append('images', file);
      }
    } else if (imagesInput) {
      formData.append('images', imagesInput);
    }

    try {
      if (editingCake) {
        await axios.put(`/api/cakes/${editingCake._id}`, formData);
        toast.success('Cake updated successfully!');
      } else {
        await axios.post('/api/cakes', formData);
        toast.success('New Cake created successfully!');
      }
      setModalOpen(false);
      fetchCakes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save cake');
    }
  };

  const handleDelete = async (cakeId) => {
    if (window.confirm('Are you sure you want to delete this cake?')) {
      try {
        await axios.delete(`/api/cakes/${cakeId}`);
        toast.success('Cake deleted');
        fetchCakes();
      } catch (err) {
        toast.error('Failed to delete cake');
      }
    }
  };

  return (
    <div>
      <AdminHeader title="Cake Management" />

      <div className="admin-content-area">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <p style={{ color: 'var(--text-gray)' }}>Manage 100% eggless cakes, prices, Cloudinary images, and homepage flags.</p>
          <button
            onClick={openCreateModal}
            style={{ background: 'var(--primary)', color: 'white', padding: '12px 20px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <FiPlus /> Add New Cake
          </button>
        </div>

        {loading ? (
          <p>Loading cake catalog...</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Cake</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Flags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cakes.map(cake => (
                <tr key={cake._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img src={cake.images[0]} alt={cake.name} style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }} />
                      <div>
                        <strong>{cake.name}</strong>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-gray)' }}>{cake.flavors?.join(', ')}</span>
                      </div>
                    </div>
                  </td>
                  <td>{cake.category?.name || 'Eggless'}</td>
                  <td><strong>₹{cake.price}</strong> {cake.discount > 0 && <span style={{ color: 'var(--primary)', fontSize: '0.8rem' }}>({cake.discount}% off)</span>}</td>
                  <td>{cake.stock}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {cake.isFeatured && <span className="status-pill status-success">Featured</span>}
                      {cake.isPopular && <span className="status-pill status-warning">Popular</span>}
                      {cake.isNewArrival && <span className="status-pill status-info">New</span>}
                      {cake.isBestSeller && <span className="status-pill status-danger">Best Seller</span>}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => openEditModal(cake)} style={{ background: '#E2E3E5', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem' }}><FiEdit /></button>
                      <button onClick={() => handleDelete(cake._id)} style={{ background: 'rgba(217, 83, 79, 0.15)', color: 'var(--danger)', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem' }}><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.3rem' }}>{editingCake ? 'Edit Cake' : 'Add New Eggless Cake'}</h3>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none' }}><FiX size={22} /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Cake Name *</label>
                <input type="text" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={name} onChange={e => setName(e.target.value)} />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Description *</label>
                <textarea rows={3} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={description} onChange={e => setDescription(e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>1 KG Price (₹) *</label>
                  <input type="number" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={price1KG} onChange={e => setPrice1KG(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Discount (%)</label>
                  <input type="number" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={discount} onChange={e => setDiscount(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Stock</label>
                  <input type="number" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={stock} onChange={e => setStock(e.target.value)} />
                </div>
              </div>

              {/* DYNAMIC WEIGHT OPTION PRICING BOX */}
              <div style={{ background: '#FAF5F2', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '16px' }}>
                <strong style={{ display: 'block', fontSize: '0.88rem', color: 'var(--secondary)', marginBottom: '10px' }}>
                  🏋️ Weight Pricing Options (Set price for each weight)
                </strong>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600 }}>0.5 KG Price (₹)</label>
                    <input type="number" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #DDD' }} value={price05} onChange={e => setPrice05(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600 }}>1 KG Price (₹)</label>
                    <input type="number" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #DDD' }} value={price1KG} onChange={e => setPrice1KG(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600 }}>2 KG Price (₹)</label>
                    <input type="number" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #DDD' }} value={price2KG} onChange={e => setPrice2KG(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600 }}>3 KG Price (₹)</label>
                    <input type="number" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #DDD' }} value={price3KG} onChange={e => setPrice3KG(e.target.value)} />
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Category *</label>
                <select style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={category} onChange={e => setCategory(e.target.value)}>
                  {categories.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Flavors (Comma separated)</label>
                <input type="text" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={flavors} onChange={e => setFlavors(e.target.value)} />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600 }}>Image File Upload (Cloudinary) or Image URL</label>
                <input type="file" multiple accept="image/*" onChange={e => setImageFiles(Array.from(e.target.files))} style={{ marginBottom: '8px' }} />
                <input type="text" placeholder="Or paste Cloudinary/Unsplash URL" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #DDD' }} value={imagesInput} onChange={e => setImagesInput(e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', margin: '20px 0' }}>
                <label><input type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} /> Featured Pick</label>
                <label><input type="checkbox" checked={isPopular} onChange={e => setIsPopular(e.target.checked)} /> Popular Cake</label>
                <label><input type="checkbox" checked={isNewArrival} onChange={e => setIsNewArrival(e.target.checked)} /> New Arrival</label>
                <label><input type="checkbox" checked={isBestSeller} onChange={e => setIsBestSeller(e.target.checked)} /> Best Seller</label>
                <label><input type="checkbox" checked={isTrending} onChange={e => setIsTrending(e.target.checked)} /> Trending</label>
                <label><input type="checkbox" checked={showOnHomepage} onChange={e => setShowOnHomepage(e.target.checked)} /> Show on Homepage</label>
              </div>

              <button type="submit" style={{ width: '100%', padding: '14px', borderRadius: '8px', background: 'var(--primary)', color: 'white', fontWeight: 600 }}>
                {editingCake ? 'Save Cake Changes' : 'Create Eggless Cake'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCakes;
