import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FaLeaf, FaAward, FaHeart, FaShieldHalved, FaCakeCandles } from 'react-icons/fa6';
import { FiCheckCircle, FiShoppingBag, FiEdit3 } from 'react-icons/fi';
import '../styles/about.css';

const About = () => {
  const [stats, setStats] = useState({
    totalDelivered: 500,
    avgRating: '4.9'
  });

  useEffect(() => {
    axios.get('/api/cakes/public/stats')
      .then(res => {
        if (res.data.success && res.data.stats) {
          setStats(res.data.stats);
        }
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      {/* 1. LUXURY HERO BANNER */}
      <section className="about-hero-section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="about-hero-badge">
              <FaCakeCandles /> Our Heritage & Craftsmanship
            </span>
            <h1 className="about-hero-title">The Art of 100% Eggless Luxury</h1>
            <p className="about-hero-desc">
              Baking pure, eggless happiness since 2018. We combine European pâtisserie precision with 100% vegetarian philosophy to craft unforgettable cake masterpieces.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. OUR STORY SPLIT SECTION */}
      <section className="about-story-section">
        <div className="container">
          <div className="about-story-grid">
            <motion.div
              className="about-image-wrapper"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <img
                src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800"
                alt="Anytime Cake Parlour Kitchen"
                className="about-main-img"
              />
              <div className="about-floating-card">
                <span className="about-floating-card-num">{Number(stats.totalDelivered).toLocaleString('en-IN')}+</span>
                <span className="about-floating-card-txt">
                  Pure Eggless<br />Celebrations
                </span>
              </div>
            </motion.div>

            <motion.div
              className="about-story-content"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="story-tag">Pure Vegetarian Philosophy</span>
              <h2 className="story-title">Uncompromising Quality. Zero Compromise on Taste.</h2>
              <p className="story-p">
                Founded with a dream to revolutionize eggless baking, Anytime Cake Parlour was born out of a passion for creating cakes that taste every bit as light, moist, and indulgent as traditional gourmet cakes.
              </p>
              <p className="story-p">
                From hand-extracting organic Madagascar vanilla beans to importing 70% dark Belgian chocolate ganache, every cake is baked fresh inside our temperature-controlled parlour kitchen using isolated, 100% vegetarian equipment.
              </p>

              <ul className="about-checklist">
                <li><FiCheckCircle /> 100% Eggless Guaranteed</li>
                <li><FiCheckCircle /> 70% Dark Belgian Cocoa</li>
                <li><FiCheckCircle /> Zero Artificial Preservatives</li>
                <li><FiCheckCircle /> Freshly Baked Per Order</li>
                <li><FiCheckCircle /> Temperature-Controlled Vans</li>
                <li><FiCheckCircle /> 100% Hygienic Kitchen</li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. DYNAMIC STATS HIGHLIGHT BAR */}
      <section className="about-stats-bar">
        <div className="container">
          <div className="about-stats-grid">
            <motion.div whileHover={{ scale: 1.04 }}>
              <div className="stat-item-num">{Number(stats.totalDelivered).toLocaleString('en-IN')}+</div>
              <div className="stat-item-label">Happy Orders Delivered</div>
            </motion.div>

            <motion.div whileHover={{ scale: 1.04 }}>
              <div className="stat-item-num">100%</div>
              <div className="stat-item-label">Pure Eggless Assurance</div>
            </motion.div>

            <motion.div whileHover={{ scale: 1.04 }}>
              <div className="stat-item-num">{stats.avgRating} ★</div>
              <div className="stat-item-label">Average Customer Rating</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. CORE PILLARS SECTION */}
      <section className="pillars-section">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '40px' }}>
            <span className="section-subtitle">Why Choose Anytime Cake</span>
            <h2 className="section-title">OUR CORE PILLARS</h2>
            <p className="section-description">Built on four foundational promises of purity, freshness, and artistic perfection.</p>
          </div>

          <div className="pillars-grid">
            <motion.div className="pillar-card" whileHover={{ y: -6 }}>
              <div className="pillar-icon-box"><FaLeaf /></div>
              <h3 className="pillar-title">100% Eggless Pure</h3>
              <p className="pillar-desc">Strictly vegetarian ingredients prepared in isolated kitchen environments to safeguard your dietary beliefs.</p>
            </motion.div>

            <motion.div className="pillar-card" whileHover={{ y: -6 }}>
              <div className="pillar-icon-box"><FaAward /></div>
              <h3 className="pillar-title">Gourmet Ingredients</h3>
              <p className="pillar-desc">Sourced from top global producers — rich Belgian cocoa, pure French butter, and organic fruit reductions.</p>
            </motion.div>

            <motion.div className="pillar-card" whileHover={{ y: -6 }}>
              <div className="pillar-icon-box"><FaHeart /></div>
              <h3 className="pillar-title">Freshly Baked Always</h3>
              <p className="pillar-desc">We never freeze or store pre-made cakes. Every single layer is baked fresh after your order confirmation.</p>
            </motion.div>

            <motion.div className="pillar-card" whileHover={{ y: -6 }}>
              <div className="pillar-icon-box"><FaShieldHalved /></div>
              <h3 className="pillar-title">Delivered With Care</h3>
              <p className="pillar-desc">Handled in specialized shock-resistant packaging and delivered in temperature-regulated vehicles.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. BAKERY PROCESS TIMELINE */}
      <section className="process-section">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '40px' }}>
            <span className="section-subtitle">How We Craft Perfection</span>
            <h2 className="section-title">OUR BAKING PROCESS</h2>
            <p className="section-description">A glimpse into how your dream eggless cake is freshly crafted from oven to doorstep.</p>
          </div>

          <div className="process-grid">
            <div className="process-step-card">
              <div className="step-num-badge">01</div>
              <h4 className="step-title">Order Confirmation</h4>
              <p className="step-desc">Your customized flavor, weight, and greeting message requirements are sent directly to our parlour kitchen.</p>
            </div>

            <div className="process-step-card">
              <div className="step-num-badge">02</div>
              <h4 className="step-title">Fresh Oven Baking</h4>
              <p className="step-desc">Our master bakers prepare 100% eggless sponge layers using pure butter and premium cocoa.</p>
            </div>

            <div className="process-step-card">
              <div className="step-num-badge">03</div>
              <h4 className="step-title">Handcrafted Styling</h4>
              <p className="step-desc">Artisanal icing, chocolate ganache drippings, and edible flower decorations are applied by hand.</p>
            </div>

            <div className="process-step-card">
              <div className="step-num-badge">04</div>
              <h4 className="step-title">Chilled Delivery</h4>
              <p className="step-desc">Sealed in tamper-proof luxury boxes and delivered directly to your doorstep or parlour pickup.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION BANNER */}
      <div className="container" style={{ paddingBottom: '90px' }}>
        <motion.div className="about-cta-banner" whileHover={{ scale: 1.01 }}>
          <h2 className="about-cta-title">Ready To Taste Pure Happiness?</h2>
          <p className="about-cta-desc">
            Explore our eggless gourmet catalog or send us your dream cake design for a custom price quote!
          </p>
          <div className="about-cta-btns">
            <Link to="/cakes" className="btn-primary" style={{ textDecoration: 'none' }}>
              <FiShoppingBag /> Explore All Cakes
            </Link>
            <Link to="/custom-cake-request" className="btn-outline" style={{ color: '#FFF', borderColor: '#FFF', textDecoration: 'none' }}>
              <FiEdit3 /> Request Custom Cake
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default About;
