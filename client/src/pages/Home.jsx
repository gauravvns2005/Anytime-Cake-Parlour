import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { FaLeaf, FaChevronDown, FaArrowRight } from 'react-icons/fa6';
import { FiShoppingBag, FiAward, FiHeart, FiClock, FiCopy, FiCheck } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import '../styles/home.css';

const heroSlides = [
  {
    id: 1,
    badge: '100% EGGLESS LUXURY PÂTISSERIE',
    headline: 'Baking Happiness, Daily.',
    subtext: 'Artisanal French Pâtisserie & Bespoke Gourmet Designer Cakes, crafted with organic vanilla, single-origin Belgian cocoa, and zero preservatives.',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800',
    title: 'Belgian Chocolate Truffle',
    subtitle: 'Rated 4.9 ★ by 1,200+ Gourmets',
    primaryBtnText: 'EXPLORE CATALOG',
    primaryBtnLink: '/cakes',
    secondaryBtnText: 'CUSTOM DESIGNER CAKE',
    secondaryBtnLink: '/custom-cake-request'
  },
  {
    id: 2,
    badge: 'BESPOKE CELEBRATION MASTERPIECES',
    headline: 'Crafted For Special Moments.',
    subtext: 'Hand-sculpted 3D custom cakes, multi-tiered wedding creations, and personalized birthday showstoppers made fresh daily.',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&q=80&w=800',
    title: 'Velvet Rose & Berry Bloom',
    subtitle: 'Award-Winning Artisan Pâtisserie',
    primaryBtnText: 'CUSTOM CAKE REQUEST',
    primaryBtnLink: '/custom-cake-request',
    secondaryBtnText: 'VIEW DESIGNER CAKES',
    secondaryBtnLink: '/cakes?category=designer'
  },
  {
    id: 3,
    badge: 'PARISIAN GOURMET DELICACIES',
    headline: 'French Almond Macarons & Cupcakes.',
    subtext: 'Melt-in-your-mouth almond macarons, creamy berry parfaits, and velvety frosted luxury cupcake gift boxes.',
    image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&q=80&w=800',
    title: 'French Macaron Suite',
    subtitle: '100% Eggless & Fresh Daily',
    primaryBtnText: 'SHOP MACARONS',
    primaryBtnLink: '/cakes?category=macarons',
    secondaryBtnText: 'SPECIAL OFFERS',
    secondaryBtnLink: '/offers'
  }
];

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [homepageData, setHomepageData] = useState({
    specialPicks: [],
    freshFromOven: [],
    popularCakes: [],
    bestSellers: []
  });
  const [categories, setCategories] = useState([]);
  
  const [dealsList, setDealsList] = useState([]);
  const [currentDealIndex, setCurrentDealIndex] = useState(0);
  const [activeDeal, setActiveDeal] = useState(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [copiedCode, setCopiedCode] = useState('');
  const [faqOpen, setFaqOpen] = useState(null);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused]);

  useEffect(() => {
    axios.get('/api/cakes/featured')
      .then(res => {
        if (res.data.success) {
          setHomepageData(res.data);
        }
      })
      .catch(err => console.error(err));

    axios.get('/api/categories')
      .then(res => {
        if (res.data.success) {
          setCategories(res.data.categories);
        }
      })
      .catch(err => console.error(err));

    fetchActiveDeals();
  }, []);

  const fetchActiveDeals = () => {
    axios.get('/api/deals')
      .then(res => {
        if (res.data.success && res.data.deals.length > 0) {
          const now = new Date();
          // Filter out expired deals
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
  };

  useEffect(() => {
    if (!activeDeal || !activeDeal.endDate) return;

    const calculateTimeLeft = () => {
      const now = new Date();
      const end = new Date(activeDeal.endDate);
      const difference = end - now;

      if (difference <= 0) {
        // Active deal has expired! Switch to next valid running deal!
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

  const toggleFaq = (index) => {
    setFaqOpen(faqOpen === index ? null : index);
  };

  const faqs = [
    { q: "Are all your cakes truly 100% eggless?", a: "Yes, absolutely! Every single cake, pastry, cupcake, and hamper produced at Anytime Pâtisserie is 100% pure eggless and crafted in a strict vegetarian bakery environment." },
    { q: "Can I customize the message or add a greeting card?", a: "Yes! During customization on the product details page or inside the shopping cart, you can write any custom greeting message to be piped on the cake in chocolate." },
    { q: "What are your delivery hours and pickup options?", a: "We deliver across Delhi NCR from 10:00 AM to 10:00 PM daily. You can choose specific 3-hour time slots or opt for instant parlour pickup at checkout." },
    { q: "How far in advance should I place my order?", a: "Most standard cakes can be baked fresh and delivered in 2 to 3 hours! For grand 3-tier wedding cakes or custom photo cakes, we recommend ordering 24 hours in advance." }
  ];

  const slide = heroSlides[currentSlide];

  return (
    <div className="home-page-wrapper">
      {/* 1. HERO SLIDER */}
      <section
        className="hero-section"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="container hero-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id + '-content'}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.5 }}
            >
              <div className="hero-badge-tag">
                <FaLeaf /> {slide.badge}
              </div>

              <h1 className="hero-script-headline">
                {slide.headline}
              </h1>

              <p className="hero-subtext">
                {slide.subtext}
              </p>

              <div className="hero-cta-wrapper">
                <Link to={slide.primaryBtnLink} className="btn-primary">
                  {slide.primaryBtnText} <FaArrowRight />
                </Link>
                <Link to={slide.secondaryBtnLink} className="btn-outline">
                  {slide.secondaryBtnText}
                </Link>
              </div>

              <div className="hero-slider-controls">
                <div className="hero-dots-row">
                  {heroSlides.map((s, index) => (
                    <button
                      key={s.id}
                      className={`hero-dot-pill ${currentSlide === index ? 'active' : ''}`}
                      onClick={() => setCurrentSlide(index)}
                      title={`Slide ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id + '-visual'}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
            >
              <div className="hero-banner-visual">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="hero-main-cake-img"
                />
                <div className="hero-floating-badge">
                  <FiAward size={22} color="var(--rose-primary)" />
                  <div>
                    <strong>{slide.title}</strong>
                    <span>{slide.subtitle}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 2. CATEGORIES SECTION */}
      <motion.section
        className="section-padding categories-section"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Gourmet Selection</span>
            <h2 className="section-title">EXPLORE CATEGORIES</h2>
            <p className="section-description">Select a category to discover our 100% eggless gourmet creations.</p>
          </div>

          <div className="circle-categories-wrapper">
            {categories.map((cat) => (
              <motion.div
                key={cat._id || cat.slug}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="circle-category-item"
              >
                <Link to={`/cakes?category=${cat.slug}`} className="circle-category-link">
                  <div className="circle-avatar-frame">
                    <img
                      src={cat.image || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=600'}
                      alt={cat.name}
                    />
                  </div>
                  <span className="circle-category-title">{cat.name}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 3. DYNAMIC ACTIVE OFFER BANNER SECTION (ONLY SHOWN IF ACTIVE UNEXPIRED DEALS EXIST!) */}
      {activeDeal && (
        <motion.section
          className="holiday-banner-section section-padding"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="container">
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

                  <Link to="/offers" className="btn-caramel offer-cta-btn">
                    ORDER TODAY <FaArrowRight />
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
          </div>
        </motion.section>
      )}

      {/* 4. SPECIAL PICKS */}
      {homepageData.specialPicks.length > 0 && (
        <section className="section-padding" style={{ backgroundColor: 'var(--white)' }}>
          <div className="container">
            <div className="section-header">
              <span className="section-subtitle">Chef's Handpicked Picks</span>
              <h2 className="section-title">Today's Special Picks</h2>
              <p className="section-description">Our master baker's handpicked recommendations for today.</p>
            </div>

            <div className="products-grid">
              {homepageData.specialPicks.map(cake => (
                <ProductCard key={cake._id} cake={cake} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. FRESH FROM OVEN */}
      {homepageData.freshFromOven.length > 0 && (
        <section className="section-padding">
          <div className="container">
            <div className="section-header">
              <span className="section-subtitle">Freshly Baked</span>
              <h2 className="section-title">Fresh From Oven</h2>
              <p className="section-description">Hot off the oven pans, ready for immediate delivery.</p>
            </div>

            <div className="products-grid">
              {homepageData.freshFromOven.map(cake => (
                <ProductCard key={cake._id} cake={cake} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. BESTSELLERS SECTION */}
      {homepageData.bestSellers && homepageData.bestSellers.length > 0 && (
        <section className="section-padding" style={{ backgroundColor: 'var(--white)' }}>
          <div className="container">
            <div className="section-header">
              <span className="section-subtitle">Customer Favorites</span>
              <h2 className="section-title">MOST LOVED BESTSELLERS</h2>
              <p className="section-description">Our top-rated 100% eggless showstoppers ordered most by gourmets.</p>
            </div>

            <div className="products-grid">
              {homepageData.bestSellers.map(cake => (
                <ProductCard key={cake._id} cake={cake} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. FAQ SECTION */}
      <section className="section-padding" style={{ backgroundColor: 'var(--white)' }}>
        <div className="container" style={{ maxWidth: '840px' }}>
          <div className="section-header">
            <span className="section-subtitle">Got Questions?</span>
            <h2 className="section-title">FREQUENTLY ASKED QUESTIONS</h2>
            <p className="section-description">Everything you need to know about our eggless pâtisserie.</p>
          </div>

          <div className="faq-accordion">
            {faqs.map((faq, index) => (
              <div key={index} className={`faq-item ${faqOpen === index ? 'open' : ''}`}>
                <button className="faq-question" onClick={() => toggleFaq(index)}>
                  <span>{faq.q}</span>
                  <FaChevronDown className="faq-icon" />
                </button>
                {faqOpen === index && (
                  <div className="faq-answer">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
