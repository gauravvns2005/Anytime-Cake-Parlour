import React from 'react';
import { Link } from 'react-router-dom';
import { FaCakeCandles, FaInstagram, FaFacebook, FaWhatsapp, FaLeaf } from 'react-icons/fa6';
import { FiMapPin, FiPhone, FiMail, FiClock } from 'react-icons/fi';
import '../styles/footer.css';

const Footer = () => {
  return (
    <footer className="footer-wrapper">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <FaCakeCandles style={{ fontSize: '2rem', color: 'var(--primary)' }} />
              <h3 style={{ margin: 0 }}>Anytime Cake Parlour</h3>
            </div>
            <p style={{ marginBottom: '16px' }}>
              Every celebration deserves an eggless masterpiece. Crafting freshly baked luxury cakes, cupcakes, pastries, and gourmet hampers with 100% pure vegetarian passion.
            </p>
            <div className="badge badge-eggless" style={{ background: 'rgba(46, 139, 87, 0.2)', color: '#4EBE7B' }}>
              <FaLeaf /> 100% Pure Eggless Guaranteed
            </div>
            <div className="social-icons-row">
              <a href="https://instagram.com/anytimecake" target="_blank" rel="noreferrer" className="social-icon-btn"><FaInstagram /></a>
              <a href="https://facebook.com/anytimecake" target="_blank" rel="noreferrer" className="social-icon-btn"><FaFacebook /></a>
              <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" className="social-icon-btn"><FaWhatsapp /></a>
            </div>
          </div>

          <div className="footer-col">
            <h3>Quick Links</h3>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/cakes">Explore All Cakes</Link></li>
              <li><Link to="/offers">Special Offers & Deals</Link></li>
              <li><Link to="/about">Our Story & Mission</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
              <li><button onClick={() => window.dispatchEvent(new Event('open-live-chat'))} style={{ background: 'none', border: 'none', color: '#C8BCB3', padding: 0, font: 'inherit', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>💬 Chat with Admin</button></li>
              <li><Link to="/dashboard">Track My Order</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Categories</h3>
            <ul className="footer-links">
              <li><Link to="/cakes?category=birthday">Birthday Cakes</Link></li>
              <li><Link to="/cakes?category=anniversary">Anniversary Cakes</Link></li>
              <li><Link to="/cakes?category=wedding">Wedding Cakes</Link></li>
              <li><Link to="/cakes?category=designer">Designer Art Cakes</Link></li>
              <li><Link to="/cakes?category=cupcakes-pastries">Cupcakes & Pastries</Link></li>
              <li><Link to="/cakes?category=photo-cake">Photo Cakes</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Parlour Information</h3>
            <ul className="contact-info-list">
              <li>
                <FiMapPin style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '4px' }} />
                <span>Kanchanpur BLW Varanasi, Uttar Pradesh - 221004</span>
              </li>
              <li>
                <FiPhone style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span>+91 98765 43210</span>
              </li>
              <li>
                <FiMail style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span>orders@anytimecake.com</span>
              </li>
              <li>
                <FiClock style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span>Mon - Sun: 09:00 AM - 09:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Anytime Cake Parlour. All rights reserved.</p>
          <p>Handcrafted with ❤️ & GSAP Animations</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
