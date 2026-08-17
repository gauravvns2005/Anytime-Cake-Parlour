import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaCakeCandles } from 'react-icons/fa6';
import { FiCalendar, FiUploadCloud, FiInfo, FiCheckCircle } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';
import '../styles/customRequest.css';

const CustomCakeRequest = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user ? user.name : '');
  const [customerEmail, setCustomerEmail] = useState(user ? user.email : '');
  const [customerPhone, setCustomerPhone] = useState(user ? user.phone : '');

  const [cakeTitle, setCakeTitle] = useState('');
  const [preferredFlavor, setPreferredFlavor] = useState('Belgium Dark Chocolate');
  const [preferredWeight, setPreferredWeight] = useState('1 KG');
  const [eventDate, setEventDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [referenceImage, setReferenceImage] = useState('');
  const [previewImage, setPreviewImage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        return toast.error('File size exceeds 5MB limit');
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result);
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!cakeTitle || cakeTitle.trim().length < 3) {
      return toast.error('Please enter a custom cake title (at least 3 characters)');
    }

    if (!description || description.trim().length < 10) {
      return toast.error('Please provide detailed design requirements (at least 10 characters)');
    }

    if (!customerName || customerName.trim().length < 2) {
      return toast.error('Please enter your full name');
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!phoneRegex.test(cleanPhone)) {
      return toast.error('Please enter a valid 10-digit Indian phone number');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customerEmail.trim())) {
      return toast.error('Please enter a valid email address');
    }

    if (!eventDate) {
      return toast.error('Please select an event date');
    }

    const selectedDate = new Date(eventDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      return toast.error('Target event date cannot be in the past!');
    }

    setIsSubmitting(true);

    try {
      const res = await axios.post('/api/custom-cakes', {
        customerName: customerName || user?.name || 'Valued Customer',
        customerEmail: customerEmail || user?.email || '',
        customerPhone: customerPhone || user?.phone || '',
        cakeTitle,
        preferredFlavor,
        preferredWeight,
        eventDate,
        description,
        referenceImage
      });

      if (res.data.success) {
        toast.success('Custom cake request submitted! Admin will review & quote price.');
        navigate('/dashboard?tab=custom-requests');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit custom cake request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="section-padding custom-request-wrapper">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '30px' }}>
          <span className="section-subtitle">Bespoke 3D Designs</span>
          <h2 className="section-title">Custom Cake Designer Request</h2>
          <p className="section-description">
            Upload your reference cake photo, tell us your weight, flavor & event requirements, and our master baker will quote a custom price & confirm approval!
          </p>
        </div>

        <form onSubmit={handleSubmitRequest} className="custom-request-card">
          <div className="custom-request-grid">
            <div>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--secondary)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaCakeCandles style={{ color: 'var(--rose-primary)' }} /> 1. Cake Requirements
              </h3>

              <div className="form-group">
                <label className="form-label">Custom Cake Title / Event Occasion *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3D Magical Unicorn Birthday Cake"
                  className="form-input"
                  value={cakeTitle}
                  onChange={(e) => setCakeTitle(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Preferred Flavor</label>
                  <select
                    className="form-select"
                    value={preferredFlavor}
                    onChange={(e) => setPreferredFlavor(e.target.value)}
                  >
                    <option value="Belgium Dark Chocolate">Belgium Dark Chocolate</option>
                    <option value="Red Velvet Truffle">Red Velvet Truffle</option>
                    <option value="Fresh Strawberry Cream">Fresh Strawberry Cream</option>
                    <option value="Vanilla Buttercream">Vanilla Buttercream</option>
                    <option value="Black Forest Special">Black Forest Special</option>
                    <option value="Butterscotch Crunch">Butterscotch Crunch</option>
                    <option value="Pineapple Delight">Pineapple Delight</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Preferred Weight</label>
                  <select
                    className="form-select"
                    value={preferredWeight}
                    onChange={(e) => setPreferredWeight(e.target.value)}
                  >
                    <option value="0.5 KG">0.5 KG (Serves 4-6)</option>
                    <option value="1 KG">1 KG (Serves 8-10)</option>
                    <option value="1.5 KG">1.5 KG (Serves 12-15)</option>
                    <option value="2 KG">2 KG (Serves 18-20)</option>
                    <option value="3 KG 2-Tier">3 KG 2-Tier (Serves 25-30)</option>
                    <option value="5 KG 3-Tier Grand">5 KG 3-Tier Grand</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Target Delivery / Event Date *</label>
                <input
                  type="date"
                  required
                  className="form-input"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Detailed Design Requirements & Instructions *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe colors, fondant details, toppers, message to write on cake, dietary preferences..."
                  className="form-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--secondary)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiUploadCloud style={{ color: 'var(--caramel-accent)' }} /> 2. Reference Photo & Contact
              </h3>

              <div className="form-group">
                <label className="form-label">Upload Reference Design Photo (Optional)</label>
                <div className="image-upload-box">
                  {previewImage ? (
                    <div style={{ textCenter: 'center', position: 'relative' }}>
                      <img src={previewImage} alt="Reference Preview" className="image-preview-thumb" />
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => { setReferenceImage(''); setPreviewImage(''); }}
                        style={{ marginTop: '10px', fontSize: '0.8rem', padding: '4px 12px' }}
                      >
                        Change Photo
                      </button>
                    </div>
                  ) : (
                    <label className="upload-dropzone">
                      <FiUploadCloud size={36} color="var(--rose-primary)" />
                      <span style={{ fontWeight: 600, marginTop: '8px', color: 'var(--secondary)' }}>Click to Upload Reference Photo</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>PNG, JPG up to 5MB</span>
                      <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                    </label>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    className="form-input"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="info-notice-box">
                <FiInfo style={{ flexShrink: 0, color: 'var(--rose-primary)', marginTop: '2px' }} />
                <span>Once submitted, our admin baker will review your design, set custom pricing & confirm approval in your Account Dashboard!</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: '20px', padding: '15px' }}
              >
                {isSubmitting ? 'Submitting Request...' : 'Submit Custom Request'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomCakeRequest;
