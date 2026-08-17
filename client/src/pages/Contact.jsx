import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FiMapPin, FiPhone, FiMail, FiClock, FiMessageSquare } from 'react-icons/fi';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || name.trim().length < 2) {
      return toast.error('Please enter your full name (at least 2 characters)');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return toast.error('Please enter a valid email address');
    }

    if (!message || message.trim().length < 10) {
      return toast.error('Please enter a detailed message (at least 10 characters)');
    }

    toast.success('Thank you! Your message has been sent to our customer care desk.');
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Get In Touch</span>
          <h2 className="section-title">Contact Anytime Cake Parlour</h2>
          <p className="section-description">Have a question about custom wedding cakes, catering, or an active order? We are here to help!</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px' }}>
          <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '36px' }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Send Us a Message</h3>
            <div className="form-group">
              <label className="form-label">Your Name *</label>
              <input type="text" required className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input type="email" required className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Subject</label>
              <input type="text" className="form-input" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea rows={4} required className="form-textarea" value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Send Message
            </button>
          </form>

          <div>
            <div className="glass-card" style={{ padding: '36px', marginBottom: '30px' }}>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Boutique Parlour Address</h3>

              <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                <FiMapPin size={24} color="var(--primary)" />
                <div>
                  <strong>Address:</strong>
                  <p style={{ fontSize: '0.9rem' }}>Kanchanpur BLW Varanasi, Uttar Pradesh - 221004</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                <FiPhone size={24} color="var(--primary)" />
                <div>
                  <strong>Phone / WhatsApp:</strong>
                  <p style={{ fontSize: '0.9rem' }}>+91 98765 43210</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                <FiMail size={24} color="var(--primary)" />
                <div>
                  <strong>Email:</strong>
                  <p style={{ fontSize: '0.9rem' }}>orders@anytimecake.com</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                <FiClock size={24} color="var(--primary)" />
                <div>
                  <strong>Opening Hours:</strong>
                  <p style={{ fontSize: '0.9rem' }}>Monday - Sunday: 09:00 AM - 09:00 PM</p>
                </div>
              </div>

              <div style={{ paddingTop: '16px', borderTop: '1px dashed var(--border-color)' }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => window.dispatchEvent(new Event('open-live-chat'))}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <FiMessageSquare /> Start Live Chat with Admin Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
