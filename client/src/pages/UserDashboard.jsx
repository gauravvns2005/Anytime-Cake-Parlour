import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiUser, FiPackage, FiHeart, FiMapPin, FiMessageSquare, FiLogOut, FiDownload, FiTrash2, FiClock, FiCheckCircle, FiXCircle, FiShoppingBag, FiX, FiExternalLink } from 'react-icons/fi';
import { FaCakeCandles, FaStar } from 'react-icons/fa6';
import { SignIn, useUser } from '@clerk/clerk-react';
import { AuthContext } from '../context/AuthContext';
import { WishlistContext } from '../context/WishlistContext';
import { CartContext } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import InvoiceModal from '../components/InvoiceModal';
import '../styles/dashboard.css';

const UserDashboard = () => {
  const { user, logoutUser, updateUserProfile } = useContext(AuthContext);
  const { wishlist } = useContext(WishlistContext);
  const { addToCart } = useContext(CartContext);
  const { isSignedIn } = useUser();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const initialTab = searchParams.get('tab') || 'orders';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [myCustomRequests, setMyCustomRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [targetCake, setTargetCake] = useState({ id: '', name: '', image: '' });
  const [ratingValue, setRatingValue] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [editName, setEditName] = useState(user ? user.name : '');
  const [editPhone, setEditPhone] = useState(user ? user.phone : '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditPhone(user.phone || '');
      fetchOrders();
      fetchCustomRequests();
    }
  }, [user]);

  const fetchOrders = () => {
    setLoadingOrders(true);
    axios.get('/api/orders/my-orders')
      .then(res => {
        if (res.data.success) setMyOrders(res.data.orders);
      })
      .catch(err => console.error(err))
      .finally(() => setLoadingOrders(false));
  };

  const fetchCustomRequests = () => {
    setLoadingRequests(true);
    axios.get('/api/custom-cakes/my-requests')
      .then(res => {
        if (res.data.success) setMyCustomRequests(res.data.requests);
      })
      .catch(err => console.error(err))
      .finally(() => setLoadingRequests(false));
  };

  const handleCancelOrder = async (e) => {
    e.preventDefault();
    if (!cancelModalOrder) return;

    try {
      setCancelling(true);
      const token = localStorage.getItem('anytimecake_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const targetId = cancelModalOrder._id || cancelModalOrder.orderId;
      const res = await axios.put(`/api/orders/${targetId}/cancel`, {
        reason: cancelReason || 'Cancelled by customer'
      }, { headers });

      if (res.data.success) {
        toast.success(res.data.message || 'Order cancelled successfully!');
        setCancelModalOrder(null);
        setCancelReason('');
        fetchOrders();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  const openRatingModal = (cakeId, name, image) => {
    setTargetCake({ id: cakeId, name, image });
    setRatingValue(5);
    setReviewComment('');
    setRatingModalOpen(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      return toast.error('Please write a short review comment');
    }
    try {
      setSubmittingReview(true);
      const res = await axios.post('/api/reviews', {
        cakeId: targetCake.id,
        rating: ratingValue,
        comment: reviewComment,
        userName: user?.name || 'Verified Customer'
      });
      if (res.data.success) {
        toast.success('Thank you for rating & reviewing this cake!');
        setRatingModalOpen(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleOrderCustomCake = (reqItem) => {
    const customCakeObj = {
      _id: 'custom_' + reqItem._id,
      name: `Custom Cake: ${reqItem.cakeTitle}`,
      images: [reqItem.referenceImage || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=300'],
      price: reqItem.adminPrice,
      selectedWeight: reqItem.preferredWeight,
      selectedFlavor: reqItem.preferredFlavor,
      customMessage: reqItem.description,
      isCustom: true
    };
    addToCart(customCakeObj, 1);
    toast.success('Approved custom cake added to cart!');
    navigate('/checkout');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updatedAddresses = [...(user?.addresses || [])];
    if (street.trim()) {
      updatedAddresses.push({
        street: street.trim(),
        city: city.trim() || 'New Delhi',
        state: 'Delhi',
        pincode: pincode.trim() || '110001',
        isDefault: updatedAddresses.length === 0
      });
    }

    const success = await updateUserProfile({
      name: editName,
      phone: editPhone,
      addresses: updatedAddresses
    });

    if (success) {
      setStreet('');
      setCity('');
      setPincode('');
    }
  };

  const handleDeleteAddress = async (indexToDelete) => {
    const updatedAddresses = (user?.addresses || []).filter((_, idx) => idx !== indexToDelete);
    await updateUserProfile({
      name: editName || user?.name,
      phone: editPhone || user?.phone,
      addresses: updatedAddresses
    });
  };

  if (!user && !isSignedIn) {
    return (
      <div className="section-padding">
        <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
          <SignIn routing="hash" fallbackRedirectUrl="/" signUpFallbackRedirectUrl="/" />
        </div>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container">
        <div className="dashboard-layout">
          <aside className="dashboard-sidebar">
            <div className="dashboard-user-card">
              <img src={user.avatar} alt={user.name} />
              <h3 style={{ fontSize: '1.1rem', color: 'var(--secondary)' }}>{user.name}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</p>
            </div>

            <ul className="dashboard-menu">
              <li>
                <button className={`dashboard-menu-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
                  <FiPackage /> My Orders ({myOrders.length})
                </button>
              </li>
              <li>
                <button className={`dashboard-menu-btn ${activeTab === 'custom-requests' ? 'active' : ''}`} onClick={() => setActiveTab('custom-requests')}>
                  <FaCakeCandles /> Custom Requests ({myCustomRequests.length})
                </button>
              </li>
              <li>
                <button className={`dashboard-menu-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
                  <FiUser /> Profile & Addresses
                </button>
              </li>
              <li>
                <button className={`dashboard-menu-btn ${activeTab === 'wishlist' ? 'active' : ''}`} onClick={() => setActiveTab('wishlist')}>
                  <FiHeart /> Wishlist ({wishlist.length})
                </button>
              </li>
              <li>
                <button className="dashboard-menu-btn" onClick={logoutUser} style={{ color: 'var(--error)' }}>
                  <FiLogOut /> Logout
                </button>
              </li>
            </ul>
          </aside>

          <main className="dashboard-content-box">
            {activeTab === 'orders' && (
              <div>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Order History</h3>

                {loadingOrders ? (
                  <p>Loading your orders...</p>
                ) : myOrders.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>You haven't placed any orders yet.</p>
                ) : (
                  myOrders.map(order => (
                    <div key={order._id} className="order-history-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <div>
                          <strong style={{ fontSize: '1.1rem', color: 'var(--primary)' }}>#{order.orderId}</strong>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '12px' }}>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <span className={`order-status-badge status-${order.orderStatus.toLowerCase()}`}>
                          Status: {order.orderStatus}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '16px 0' }}>
                        {order.orderItems.map((item, i) => {
                          const cakeId = item.cake?._id || item.cake;
                          const cakeSlug = item.cake?.slug || item.slug || (typeof item.cake === 'string' && !item.cake.startsWith('custom_') ? item.cake : null);

                          return (
                            <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'center', padding: '12px 14px', background: 'var(--light-gray)', borderRadius: '0px !important', border: '1px solid var(--border-color)' }}>
                              {/* Clickable Image Thumbnail */}
                              <img
                                src={item.image || (item.images && item.images[0]) || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=300'}
                                alt={item.name}
                                style={{ width: '68px', height: '68px', borderRadius: '0px !important', objectFit: 'cover', border: '1px solid #E5DCD5', flexShrink: 0, cursor: cakeSlug ? 'pointer' : 'default' }}
                                onClick={() => { if (cakeSlug) navigate(`/cakes/${cakeSlug}`); }}
                                title={cakeSlug ? "Click to view product details" : item.name}
                              />
                              <div style={{ flex: 1 }}>
                                <h4
                                  style={{ fontSize: '0.98rem', color: 'var(--secondary)', marginBottom: '4px', fontWeight: 700, cursor: cakeSlug ? 'pointer' : 'default', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                  onClick={() => { if (cakeSlug) navigate(`/cakes/${cakeSlug}`); }}
                                  title={cakeSlug ? "Click to view product details" : item.name}
                                >
                                  {item.name} {cakeSlug && <FiExternalLink size={13} color="var(--rose-primary)" />}
                                </h4>

                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                  <span className="badge badge-primary" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>
                                    {item.selectedWeight || item.weight || '0.5 KG'}
                                  </span>
                                  {(item.selectedFlavor || item.flavor) && (
                                    <span className="badge badge-gold" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>
                                      {item.selectedFlavor || item.flavor}
                                    </span>
                                  )}
                                  <span>Qty: <strong>{item.quantity}</strong></span>
                                </div>
                                {item.customMessage && (
                                  <p style={{ fontSize: '0.78rem', color: 'var(--primary)', fontStyle: 'italic', marginTop: '4px' }}>
                                    Msg: "{item.customMessage}"
                                  </p>
                                )}
                              </div>

                              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                                <strong style={{ fontSize: '1.05rem', color: 'var(--primary)' }}>₹{item.price * item.quantity}</strong>
                                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>₹{item.price} each</span>
                                {!item.isCustom && cakeId && (
                                  <button
                                    className="btn-outline"
                                    style={{ padding: '4px 10px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '4px', borderColor: 'var(--rose-primary)', color: 'var(--rose-primary)', marginTop: '4px' }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openRatingModal(cakeId, item.name, item.image);
                                    }}
                                  >
                                    <FaStar color="#F4C542" /> Rate Item
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {(() => {
                        const statusLower = (order.orderStatus || '').toLowerCase();
                        const canCancel = !['preparing', 'baking', 'ready', 'completed', 'delivered', 'out for delivery', 'cancelled'].includes(statusLower);

                        return (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px dashed var(--border-color)', fontSize: '0.88rem', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                              <span>Delivery Date: <strong>{order.deliveryDate}</strong> ({order.deliveryTimeSlot})</span>
                              <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Payment: <strong>{order.paymentMethod}</strong> ({order.paymentStatus})</span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '1.1rem' }}>Total: <strong style={{ color: 'var(--primary)' }}>₹{Number(order.totalAmount).toLocaleString('en-IN')}</strong></span>

                              <button className="btn-outline" onClick={() => setInvoiceOrder(order)} style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                                <FiDownload /> Invoice
                              </button>

                              {canCancel && (
                                <button
                                  className="btn-outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCancelModalOrder(order);
                                    setCancelReason('');
                                  }}
                                  style={{ padding: '6px 12px', fontSize: '0.78rem', borderColor: '#E74C3C', color: '#E74C3C' }}
                                >
                                  <FiXCircle /> Cancel Order
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'custom-requests' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '1.4rem' }}>Custom Cake Requests</h3>
                  <button className="btn-primary" onClick={() => navigate('/custom-cake-request')} style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                    + New Custom Request
                  </button>
                </div>

                {loadingRequests ? (
                  <p>Loading custom requests...</p>
                ) : myCustomRequests.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', background: '#FAF5F2', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
                    <FaCakeCandles size={36} color="var(--rose-primary)" style={{ marginBottom: '12px' }} />
                    <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>You haven't submitted any custom cake design requests yet.</p>
                    <button className="btn-primary" onClick={() => navigate('/custom-cake-request')}>
                      Submit Your First Custom Design
                    </button>
                  </div>
                ) : (
                  myCustomRequests.map(reqItem => (
                    <div key={reqItem._id} className="glass-card" style={{ padding: '20px', marginBottom: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div>
                          <strong style={{ fontSize: '1.15rem', color: 'var(--secondary)' }}>{reqItem.cakeTitle}</strong>
                          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Target Date: <strong>{reqItem.eventDate}</strong> • Requested on {new Date(reqItem.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <span className={`badge ${
                          reqItem.status === 'Approved' ? 'badge-primary' :
                          reqItem.status === 'Rejected' ? 'badge-error' : 'badge-gold'
                        }`} style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                          Status: {reqItem.status}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '20px', margin: '14px 0', alignItems: 'center' }}>
                        {reqItem.referenceImage ? (
                          <img src={reqItem.referenceImage} alt="Reference" style={{ width: '90px', height: '90px', borderRadius: '12px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
                        ) : (
                          <div style={{ width: '90px', height: '90px', borderRadius: '12px', background: '#FAF5F2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--rose-primary)' }}>
                            <FaCakeCandles size={28} />
                          </div>
                        )}

                        <div style={{ flex: 1, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          <p><strong>Flavor:</strong> {reqItem.preferredFlavor} • <strong>Weight:</strong> {reqItem.preferredWeight}</p>
                          <p style={{ margin: '4px 0', color: 'var(--text-muted)' }}><strong>Details:</strong> "{reqItem.description}"</p>
                          {reqItem.adminNotes && (
                            <p style={{ color: 'var(--rose-primary)', fontStyle: 'italic', marginTop: '6px' }}>
                              <strong>Baker Note:</strong> "{reqItem.adminNotes}"
                            </p>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px dashed var(--border-color)' }}>
                        <div>
                          {reqItem.status === 'Approved' ? (
                            <span style={{ fontSize: '1.15rem' }}>Quoted Price: <strong style={{ color: 'var(--rose-primary)' }}>₹{reqItem.adminPrice}</strong></span>
                          ) : (
                            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Quotation Pending Admin Review</span>
                          )}
                        </div>

                        {reqItem.status === 'Approved' && (
                          <button className="btn-primary" onClick={() => handleOrderCustomCake(reqItem)} style={{ padding: '8px 20px', fontSize: '0.85rem' }}>
                            <FiShoppingBag /> Order Approved Custom Cake
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            
            {activeTab === 'profile' && (
              <div>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Profile Information</h3>

                <form onSubmit={handleSaveProfile} style={{ maxWidth: '600px' }}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address (Read Only)</label>
                    <input type="email" disabled className="form-input" value={user.email} style={{ background: 'var(--light-gray)' }} />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" className="form-input" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                  </div>

                  {user?.addresses && user.addresses.length > 0 && (
                    <div style={{ marginBottom: '24px' }}>
                      <h4 style={{ margin: '16px 0 12px 0', fontSize: '1rem', color: 'var(--secondary)' }}>Saved Delivery Addresses</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {user.addresses.map((addr, idx) => (
                          <div key={idx} className="glass-card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                              <strong style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>{addr.street}</strong>
                              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{addr.city}, {addr.state} - {addr.pincode}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteAddress(idx)}
                              style={{ background: 'rgba(217, 56, 86, 0.12)', color: 'var(--error)', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                              <FiTrash2 /> Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <h4 style={{ margin: '24px 0 12px 0', fontSize: '1rem', color: 'var(--secondary)' }}>Add New Saved Delivery Address</h4>
                  <div className="form-group">
                    <label className="form-label">Street Address</label>
                    <input type="text" placeholder="e.g. Park Street, Flat 401" className="form-input" value={street} onChange={(e) => setStreet(e.target.value)} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label">City</label>
                      <input type="text" placeholder="New Delhi" className="form-input" value={city} onChange={(e) => setCity(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Pincode</label>
                      <input type="text" placeholder="110001" className="form-input" value={pincode} onChange={(e) => setPincode(e.target.value)} />
                    </div>
                  </div>

                  <button type="submit" className="btn-primary" style={{ marginTop: '16px' }}>
                    Save Profile Changes
                  </button>
                </form>
              </div>
            )}

            
            {activeTab === 'wishlist' && (
              <div>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Saved Wishlist</h3>
                {wishlist.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No items in your wishlist.</p>
                ) : (
                  <div className="products-grid">
                    {wishlist.map(cake => (
                      <ProductCard key={cake._id} cake={cake} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      
      {ratingModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border-color)', width: '100%', maxWidth: '480px', padding: '24px', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)' }}>Rate & Review Item</h3>
              <button onClick={() => setRatingModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}><FiX /></button>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px', padding: '10px', background: 'var(--bg-color)', border: '1px solid var(--border-color)' }}>
              <img src={targetCake.image} alt={targetCake.name} style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
              <div>
                <strong style={{ fontSize: '0.95rem', color: 'var(--secondary)', display: 'block' }}>{targetCake.name}</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Share your feedback with fellow gourmets</span>
              </div>
            </div>

            <form onSubmit={handleReviewSubmit}>
              <div style={{ marginBottom: '16px', textAlign: 'center' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--secondary)', display: 'block', marginBottom: '8px' }}>
                  YOUR RATING ({ratingValue} / 5 STARS)
                </label>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                      key={star}
                      size={26}
                      color={star <= ratingValue ? '#F4C542' : '#DDD'}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setRatingValue(star)}
                    />
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--secondary)', display: 'block', marginBottom: '6px' }}>
                  YOUR REVIEW COMMENT *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="How was the taste, freshness, texture, and delivery presentation?"
                  style={{ width: '100%', padding: '10px', border: '1.5px solid var(--border-color)', outline: 'none', fontSize: '0.88rem' }}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setRatingModalOpen(false)} className="btn-outline" style={{ flex: 1, justifyContent: 'center', padding: '9px 16px', fontSize: '0.8rem' }}>
                  Cancel
                </button>
                <button type="submit" disabled={submittingReview} className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '9px 16px', fontSize: '0.8rem' }}>
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CANCEL ORDER MODAL */}
      {cancelModalOrder && (
        <div className="modal-overlay" onClick={() => setCancelModalOrder(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.25rem', color: '#E74C3C', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiXCircle /> Cancel Order #{cancelModalOrder.orderId || String(cancelModalOrder._id).slice(-8).toUpperCase()}
              </h3>
              <button className="icon-btn" onClick={() => setCancelModalOrder(null)}>
                <FiX size={18} />
              </button>
            </div>

            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: 1.5 }}>
              Are you sure you want to cancel this order?
              <br />
              <strong style={{ color: 'var(--secondary)' }}>
                Note: You can cancel your order anytime before our parlour kitchen sets the order status to "Preparing".
              </strong>
            </p>

            <form onSubmit={handleCancelOrder}>
              <div style={{ marginBottom: '20px' }}>
                <label className="form-label" style={{ fontSize: '0.82rem' }}>Reason for Cancellation (Optional)</label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  placeholder="e.g. Ordered by mistake, wrong delivery address..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  style={{ fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setCancelModalOrder(null)}
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center', background: '#E74C3C', borderColor: '#E74C3C' }}
                >
                  {cancelling ? 'Cancelling...' : 'Confirm Cancel Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <InvoiceModal
        order={invoiceOrder}
        isOpen={!!invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  );
};

export default UserDashboard;
