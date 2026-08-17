import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { FaArrowRight } from 'react-icons/fa6';
import { FiCopy, FiCheck, FiScissors, FiClock, FiAward } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import '../styles/offers.css';

const sampleFallbackCoupons = [
  {
    _id: 'c1',
    code: 'WELCOME150',
    discountType: 'flat',
    discountValue: 150,
    minOrderValue: 799,
    description: 'Flat ₹150 OFF on your first 100% eggless gourmet cake order'
  },
  {
    _id: 'c2',
    code: 'PARIS20',
    discountType: 'percentage',
    discountValue: 20,
    minOrderValue: 999,
    description: 'Flat 20% OFF on Belgian Truffle & Macaron collections'
  },
  {
    _id: 'c3',
    code: 'FESTIVE250',
    discountType: 'flat',
    discountValue: 250,
    minOrderValue: 1499,
    description: 'Flat ₹250 OFF on all 3D Custom Designer & Multi-Tier cakes'
  },
  {
    _id: 'c4',
    code: 'FREEDELIVERY',
    discountType: 'flat',
    discountValue: 99,
    minOrderValue: 499,
    description: 'Free Express Shipping & Custom Greeting Card on orders above ₹499'
  }
];

const Offers = () => {
  const [dealsList, setDealsList] = useState([]);
  const [currentDealIndex, setCurrentDealIndex] = useState(0);
  const [activeDeal, setActiveDeal] = useState(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const [coupons, setCoupons] = useState([]);
  const [discountedCakes, setDiscountedCakes] = useState([]);
  const [copiedCode, setCopiedCode] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    const fetchDeals = axios.get('/api/deals')
      .then(res => {
        if (res.data.success && res.data.deals.length > 0) {
          const now = new Date();
          const runningDeals = res.data.deals.filter(deal => {
            if (!deal.endDate) return true;
            return new Date(deal.endDate) > now;
          });

          if (runningDeals.length > 0) {
            setDealsList(runningDeals);
            setCurrentDealIndex(0);
            setActiveDeal(runningDeals[0]);
          } else {
            setDealsList([]);
            setActiveDeal(null);
          }
        } else {
          setDealsList([]);
          setActiveDeal(null);
        }
      })
      .catch(() => {
        setDealsList([]);
        setActiveDeal(null);
      });

    const fetchCoupons = axios.get('/api/coupons')
      .then(res => {
        if (res.data.success && res.data.coupons.length > 0) {
          setCoupons(res.data.coupons);
        } else {
          setCoupons(sampleFallbackCoupons);
        }
      })
      .catch(() => setCoupons(sampleFallbackCoupons));

    const fetchCakes = axios.get('/api/cakes')
      .then(res => {
        if (res.data.success) {
          const onSale = res.data.cakes.filter(c => c.discount > 0);
          setDiscountedCakes(onSale.slice(0, 8));
        }
      })
      .catch(err => console.error(err));

    Promise.all([fetchDeals, fetchCoupons, fetchCakes])
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!activeDeal || !activeDeal.endDate) return;

    const calculateTimeLeft = () => {
      const now = new Date();
      const end = new Date(activeDeal.endDate);
      const difference = end - now;

      if (difference <= 0) {
        // Active deal expired, switch to next running deal
        const remainingDeals = dealsList.filter(d => d._id !== activeDeal._id && new Date(d.endDate) > new Date());
        if (remainingDeals.length > 0) {
          setDealsList(remainingDeals);
          setCurrentDealIndex(0);
          setActiveDeal(remainingDeals[0]);
        } else {
          setDealsList([]);
          setActiveDeal(null);
        }
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [activeDeal, dealsList]);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon code '${code}' copied to clipboard!`);
    setTimeout(() => setCopiedCode(''), 3000);
  };

  return (
    <div className="offers-page-wrapper section-padding">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '36px' }}>
          <span className="section-subtitle">Exclusive Savings</span>
          <h2 className="section-title">OFFERS & PROMO VOUCHERS</h2>
          <p className="section-description">Unlock exclusive promotional savings on 100% Eggless Gourmet Cakes & Macarons.</p>
        </div>

        {/* LUXURY DYNAMIC OFFER BANNER SECTION */}
        {activeDeal && (
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ marginBottom: '50px' }}
          >
            <div className="holiday-banner-card">
              <div className="holiday-left-visual">
                <img
                  src={activeDeal.bannerImage || 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&q=80&w=800'}
                  alt={activeDeal.title}
                />
                <div className="deal-image-floating-badge">
                  <FiAward color="var(--rose-primary)" size={16} />
                  <span>SPECIAL PARLOUR DEAL</span>
                </div>
              </div>

              <div className="holiday-right-content">
                <div className="offer-header-row">
                  <span className="discount-pill-badge">
                    LIMITED TIME PARLOUR OFFER
                  </span>
                  {dealsList.length > 1 && (
                    <span className="offer-counter-pill">
                      Running Offer {currentDealIndex + 1} of {dealsList.length}
                    </span>
                  )}
                </div>

                <h2 className="holiday-script-title">{activeDeal.title}</h2>

                <p className="holiday-sub-desc">
                  {activeDeal.subtitle}
                </p>

                <div className="live-countdown-container">
                  <span className="countdown-title">⚡ SALE ENDS IN:</span>
                  <div className="countdown-clock-row">
                    <div className="clock-box">
                      <span className="clock-num">{String(timeLeft.days).padStart(2, '0')}</span>
                      <span className="clock-label">DAYS</span>
                    </div>
                    <span className="clock-colon">:</span>
                    <div className="clock-box">
                      <span className="clock-num">{String(timeLeft.hours).padStart(2, '0')}</span>
                      <span className="clock-label">HOURS</span>
                    </div>
                    <span className="clock-colon">:</span>
                    <div className="clock-box">
                      <span className="clock-num">{String(timeLeft.minutes).padStart(2, '0')}</span>
                      <span className="clock-label">MINS</span>
                    </div>
                    <span className="clock-colon">:</span>
                    <div className="clock-box">
                      <span className="clock-num">{String(timeLeft.seconds).padStart(2, '0')}</span>
                      <span className="clock-label">SECS</span>
                    </div>
                  </div>
                </div>

                <div className="holiday-action-row">
                  {activeDeal.code && (
                    <button
                      className={`btn-primary coupon-copy-btn ${copiedCode === activeDeal.code ? 'copied' : ''}`}
                      onClick={() => handleCopyCode(activeDeal.code)}
                    >
                      <FiCopy /> {copiedCode === activeDeal.code ? 'COPIED! ✓' : `USE CODE: ${activeDeal.code}`}
                    </button>
                  )}

                  <Link to="/cakes" className="btn-caramel offer-cta-btn">
                    SHOP DEAL NOW <FaArrowRight />
                  </Link>

                  {dealsList.length > 1 && (
                    <button
                      type="button"
                      className="btn-outline offer-next-btn"
                      onClick={() => {
                        const nextIdx = (currentDealIndex + 1) % dealsList.length;
                        setCurrentDealIndex(nextIdx);
                        setActiveDeal(dealsList[nextIdx]);
                      }}
                    >
                      Next Offer →
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ACTIVE PROMO COUPONS */}
        <div style={{ marginTop: '20px', marginBottom: '20px' }}>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', color: 'var(--secondary)', textTransform: 'uppercase', marginBottom: '4px' }}>
            ACTIVE PROMO COUPONS ({coupons.length})
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Click copy code and paste during checkout to apply your discount.
          </p>
        </div>

        <div className="coupons-grid">
          {coupons.map((c, index) => (
            <motion.div
              key={c._id || index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.08 }}
            >
              <div className="coupon-ticket-card">
                <div className="coupon-ticket-left">
                  <span className="coupon-badge-tag">
                    {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `FLAT ₹${c.discountValue} OFF`}
                  </span>
                  <div className="coupon-code-text">{c.code}</div>
                  <span className="coupon-ticket-desc">
                    {c.description || `On orders above ₹${c.minOrderValue}`}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--caramel-accent)', fontWeight: 700, marginTop: '2px' }}>
                    MIN ORDER: ₹{c.minOrderValue}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  <FiScissors style={{ color: 'var(--border-color)', fontSize: '1.1rem' }} />
                  <button
                    className={`btn-copy-ticket ${copiedCode === c.code ? 'copied' : ''}`}
                    onClick={() => handleCopyCode(c.code)}
                  >
                    {copiedCode === c.code ? <FiCheck /> : <FiCopy />}
                    {copiedCode === c.code ? 'COPIED' : 'COPY'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* DISCOUNTED CREATIONS GRID */}
        {discountedCakes.length > 0 && (
          <div style={{ marginTop: '60px' }}>
            <div className="section-header" style={{ marginBottom: '24px', textAlign: 'left' }}>
              <span className="section-subtitle">On Sale Now</span>
              <h2 className="section-title" style={{ fontSize: '1.8rem' }}>SPECIAL DISCOUNTED CREATIONS</h2>
              <p className="section-description">Handcrafted gourmet cakes currently on festive celebration discount.</p>
            </div>

            <div className="products-grid">
              {discountedCakes.map(cake => (
                <ProductCard key={cake._id} cake={cake} />
              ))}
            </div>
          </div>
        )}

        {/* COUPON STEPS */}
        <div className="coupon-steps-container">
          <div className="step-card">
            <div className="step-number">1</div>
            <div className="step-content">
              <h4>Select Your Cake</h4>
              <p>Choose your preferred weight, flavor, and custom message.</p>
            </div>
          </div>

          <div className="step-card">
            <div className="step-number">2</div>
            <div className="step-content">
              <h4>Copy Coupon Code</h4>
              <p>Click the 1-Click Copy button on any promo ticket above.</p>
            </div>
          </div>

          <div className="step-card">
            <div className="step-number">3</div>
            <div className="step-content">
              <h4>Apply At Checkout</h4>
              <p>Paste code on cart checkout to enjoy instant discount savings!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Offers;
