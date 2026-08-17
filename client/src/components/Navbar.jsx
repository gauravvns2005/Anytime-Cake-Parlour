import React, { useState, useContext, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { FaCakeCandles } from 'react-icons/fa6';
import { FiSearch, FiHeart, FiShoppingBag, FiUser, FiLogOut, FiMenu, FiX, FiChevronDown, FiPackage, FiGrid, FiBell } from 'react-icons/fi';
import { SignInButton, UserButton, useClerk, useUser } from '@clerk/clerk-react';
import { CartContext } from '../context/CartContext';
import { WishlistContext } from '../context/WishlistContext';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import LiveSearch from './LiveSearch';
import '../styles/navbar.css';

const Navbar = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isMobileCatExpand, setIsMobileCatExpand] = useState(false);

  const [categories, setCategories] = useState([]);
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('anytimecake_notifications');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const { cartItems, clearCart } = useContext(CartContext);
  const { wishlist, clearWishlist } = useContext(WishlistContext);
  const { user: localUser, logoutUser } = useContext(AuthContext);
  const { user: clerkUser, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const socket = useContext(SocketContext);
  const navigate = useNavigate();

  const dropdownRef = useRef(null);
  const categoryRef = useRef(null);
  const notifRef = useRef(null);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const isUserAuthenticated = isSignedIn || !!localUser;

  useEffect(() => {
    try {
      localStorage.setItem('anytimecake_notifications', JSON.stringify(notifications));
    } catch (err) {
      console.error(err);
    }
  }, [notifications]);

  useEffect(() => {
    if (!socket) return;

    const uId = localUser?._id || clerkUser?.id;
    const uEmail = localUser?.email || clerkUser?.primaryEmailAddress?.emailAddress;
    if (uId || uEmail) {
      socket.emit('join_room', { userId: uId, customerEmail: uEmail });
    }

    const handleOrderStatusUpdate = (notifData) => {
      if (uId && notifData.userId && String(notifData.userId) !== String(uId)) {
        return;
      }
      if (uEmail && notifData.customerEmail && String(notifData.customerEmail).toLowerCase() !== String(uEmail).toLowerCase()) {
        return;
      }

      setNotifications(prev => [notifData, ...prev]);
      toast.info(`📦 Order #${notifData.orderId}: Status updated to ${notifData.orderStatus.toUpperCase()}!`, { icon: '🔔' });
    };

    socket.on('order_status_updated', handleOrderStatusUpdate);

    return () => {
      socket.off('order_status_updated', handleOrderStatusUpdate);
    };
  }, [socket, localUser, clerkUser]);

  const unreadNotifsCount = notifications.filter(n => !n.read).length;

  const markAllNotifsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearAllNotifs = () => {
    setNotifications([]);
  };

  const getUserDisplayName = () => {
    if (localUser && localUser.name && localUser.name.trim() && localUser.name !== 'Valued Customer') {
      return localUser.name;
    }
    if (isSignedIn && clerkUser) {
      if (clerkUser.firstName && clerkUser.firstName.trim()) {
        return clerkUser.lastName ? `${clerkUser.firstName} ${clerkUser.lastName}` : clerkUser.firstName;
      }
      if (clerkUser.fullName && clerkUser.fullName.trim()) return clerkUser.fullName;
      if (clerkUser.username && clerkUser.username.trim()) return clerkUser.username;
      const email = clerkUser.primaryEmailAddress?.emailAddress;
      if (email) {
        const usernameFromEmail = email.split('@')[0];
        return usernameFromEmail.charAt(0).toUpperCase() + usernameFromEmail.slice(1);
      }
    }
    if (localUser && localUser.email) {
      const usernameFromEmail = localUser.email.split('@')[0];
      return usernameFromEmail.charAt(0).toUpperCase() + usernameFromEmail.slice(1);
    }
    return 'Customer';
  };

  const getUserEmailDisplay = () => {
    if (localUser && localUser.email) return localUser.email;
    if (clerkUser && clerkUser.primaryEmailAddress?.emailAddress) {
      return clerkUser.primaryEmailAddress.emailAddress;
    }
    return 'Customer Account';
  };

  const displayName = getUserDisplayName();
  const emailDisplay = getUserEmailDisplay();
  const avatarUrl = clerkUser?.imageUrl || localUser?.avatar;

  useEffect(() => {
    axios.get('/api/categories')
      .then(res => {
        if (res.data.success) {
          setCategories(res.data.categories);
        }
      })
      .catch(err => console.error(err));
  }, []);

  const handleGlobalLogout = async () => {
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    clearCart();
    clearWishlist();
    localStorage.removeItem('anytimecake_cart');
    localStorage.removeItem('anytimecake_wishlist');
    if (isSignedIn) {
      await signOut();
    }
    logoutUser();
    navigate('/');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (categoryRef.current && !categoryRef.current.contains(event.target)) {
        setIsCategoryDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <div className="top-announcement-bar">
        {isUserAuthenticated ? (
          <span>
            ✨ WELCOME BACK, <strong style={{ color: '#FFD700', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{displayName}</strong>! 👋 WELCOME TO ANYTIME CAKE PARLOUR • 100% EGGLESS LUXURY BAKERY ✨
          </span>
        ) : (
          <span>✨ 100% EGGLESS LUXURY CAKES & GOURMET DESIGNER MASTERPIECES | FREE DELIVERY AVAILABLE ✨</span>
        )}
      </div>

      <header className="navbar-wrapper">
        <div className="container navbar-container">
          <Link to="/" className="nav-brand">
            <FaCakeCandles className="brand-icon" />
            <div>
              <h1 className="brand-name">
                Anytime Cake <span className="script-accent" style={{ fontSize: '1.15em' }}>Parlour</span>
              </h1>
              <span className="brand-tagline">100% Eggless Luxury Cakes</span>
            </div>
          </Link>

          <nav className="desktop-nav">
            <ul className="nav-menu">
              <li><NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Home</NavLink></li>
              <li><NavLink to="/cakes" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Cakes</NavLink></li>
              <li
                className="nav-dropdown-wrapper"
                ref={categoryRef}
                onMouseEnter={() => setIsCategoryDropdownOpen(true)}
                onMouseLeave={() => setIsCategoryDropdownOpen(false)}
              >
                <button
                  className={`nav-link nav-dropdown-btn ${isCategoryDropdownOpen ? 'active' : ''}`}
                  onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                >
                  Categories <FiChevronDown className={`chevron-icon ${isCategoryDropdownOpen ? 'open' : ''}`} />
                </button>

                <AnimatePresence>
                  {isCategoryDropdownOpen && (
                    <motion.div
                      className="nav-categories-dropdown"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }}
                    >
                      {categories.map((cat) => (
                        <Link
                          key={cat._id || cat.slug}
                          to={`/cakes?category=${cat.slug}`}
                          className="nav-category-item"
                          onClick={() => setIsCategoryDropdownOpen(false)}
                        >
                          {cat.image ? (
                            <img src={cat.image} alt={cat.name} className="nav-cat-thumb" />
                          ) : (
                            <FaCakeCandles className="nav-cat-icon" />
                          )}
                          <span>{cat.name}</span>
                        </Link>
                      ))}
                      <div className="dropdown-divider" style={{ margin: '6px 0' }} />
                      <Link
                        to="/cakes"
                        className="nav-category-item view-all-cat"
                        onClick={() => setIsCategoryDropdownOpen(false)}
                      >
                        <FiGrid style={{ color: 'var(--rose-primary)' }} />
                        <strong>View All Categories & Catalog</strong>
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>

              <li><NavLink to="/offers" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Offers</NavLink></li>
              <li><NavLink to="/custom-cake-request" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Custom Request</NavLink></li>
              <li><NavLink to="/about" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>About</NavLink></li>
              <li><NavLink to="/contact" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Contact</NavLink></li>
            </ul>
          </nav>

          <div className="nav-actions">
            <button className="icon-btn" onClick={() => setIsSearchOpen(true)} title="Search Cakes">
              <FiSearch />
            </button>

            <div style={{ position: 'relative' }} ref={notifRef}>
              <button
                className="icon-btn"
                onClick={() => {
                  setIsNotifOpen(!isNotifOpen);
                  if (!isNotifOpen) markAllNotifsRead();
                }}
                title="Order Notifications"
              >
                <FiBell />
                {unreadNotifsCount > 0 && <span className="badge-count">{unreadNotifsCount}</span>}
              </button>

              {isNotifOpen && (
                <div className="nav-notif-dropdown">
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAF5F2' }}>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>Order Notifications</strong>
                    {notifications.length > 0 && (
                      <button onClick={clearAllNotifs} style={{ background: 'none', border: 'none', color: 'var(--rose-primary)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}>
                        Clear All
                      </button>
                    )}
                  </div>

                  <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        No order updates yet.
                      </div>
                    ) : (
                      notifications.map((n, idx) => (
                        <div
                          key={n.id || idx}
                          style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', cursor: 'pointer', background: n.read ? 'white' : '#FFF9F6' }}
                          onClick={() => {
                            setIsNotifOpen(false);
                            navigate('/dashboard?tab=orders');
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <span className={`status-pill status-${n.orderStatus?.toLowerCase()}`} style={{ fontSize: '0.7rem' }}>
                              {n.orderStatus}
                            </span>
                            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                              {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p style={{ fontSize: '0.82rem', color: 'var(--secondary)', fontWeight: 600, margin: '2px 0' }}>{n.message}</p>
                          <span style={{ fontSize: '0.72rem', color: 'var(--rose-primary)' }}>Click to view order details →</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link to="/wishlist" className="icon-btn" title="Saved Wishlist">
              <FiHeart />
              {wishlist.length > 0 && <span className="badge-count">{wishlist.length}</span>}
            </Link>

            <Link to="/cart" className="icon-btn" title="Shopping Cart">
              <FiShoppingBag />
              {totalCartCount > 0 && <span className="badge-count">{totalCartCount}</span>}
            </Link>

            {isUserAuthenticated ? (
              <div className="user-profile-menu-container" ref={dropdownRef}>
                <button
                  className="user-pill-btn"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  title="My Account"
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={displayName} className="user-pill-avatar" />
                  ) : (
                    <div className="user-avatar-placeholder">
                      <FiUser />
                    </div>
                  )}
                  <span className="user-pill-name">Welcome, {displayName.split(' ')[0]} 👋</span>
                  <FiChevronDown className={`chevron-icon ${isUserMenuOpen ? 'open' : ''}`} />
                </button>

                {isUserMenuOpen && (
                  <div className="user-dropdown-menu">
                    <div className="dropdown-user-header">
                      <span style={{ fontSize: '0.7rem', color: 'var(--rose-primary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: '2px' }}>
                        👋 WELCOME BACK
                      </span>
                      <strong>{displayName}</strong>
                      <span className="dropdown-user-email">{emailDisplay}</span>
                    </div>

                    <div className="dropdown-divider" />

                    <Link
                      to="/dashboard"
                      className="dropdown-item"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <FiPackage /> My Orders & Profile
                    </Link>

                    <Link
                      to="/wishlist"
                      className="dropdown-item"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <FiHeart /> Saved Wishlist ({wishlist.length})
                    </Link>

                    <div className="dropdown-divider" />

                    <button className="dropdown-item logout-item" onClick={handleGlobalLogout}>
                      <FiLogOut /> Logout Account
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <SignInButton mode="modal" fallbackRedirectUrl="/" signUpFallbackRedirectUrl="/">
                <button className="btn-primary-sharp">
                  <FiUser /> Sign In
                </button>
              </SignInButton>
            )}

            <button
              className="mobile-hamburger-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              title="Toggle Menu"
            >
              {isMobileMenuOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              className="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
            />

            <motion.aside
              className="mobile-drawer-menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
            >
              <div className="drawer-header">
                <div>
                  <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)' }}>Anytime Cake</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--rose-primary)', fontWeight: 700 }}>PARIS • NEW DELHI</span>
                </div>
                <button className="icon-btn" onClick={() => setIsMobileMenuOpen(false)}>
                  <FiX />
                </button>
              </div>

              <div className="drawer-body">
                <ul className="drawer-menu-list">
                  <li><NavLink to="/" onClick={() => setIsMobileMenuOpen(false)} className="drawer-link">Home</NavLink></li>
                  <li><NavLink to="/cakes" onClick={() => setIsMobileMenuOpen(false)} className="drawer-link">Cakes Catalogue</NavLink></li>
                  <li>
                    <button
                      className="drawer-link"
                      style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'transparent', textAlign: 'left' }}
                      onClick={() => setIsMobileCatExpand(!isMobileCatExpand)}
                    >
                      <span>Categories</span>
                      <FiChevronDown className={`chevron-icon ${isMobileCatExpand ? 'open' : ''}`} />
                    </button>
                    {isMobileCatExpand && (
                      <div className="mobile-categories-list">
                        {categories.map((cat) => (
                          <Link
                            key={cat._id || cat.slug}
                            to={`/cakes?category=${cat.slug}`}
                            className="mobile-cat-sublink"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>

                  <li><NavLink to="/offers" onClick={() => setIsMobileMenuOpen(false)} className="drawer-link">Special Offers</NavLink></li>
                  <li><NavLink to="/custom-cake-request" onClick={() => setIsMobileMenuOpen(false)} className="drawer-link">Custom Designer Request</NavLink></li>
                  <li><NavLink to="/about" onClick={() => setIsMobileMenuOpen(false)} className="drawer-link">About Us</NavLink></li>
                  <li><NavLink to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="drawer-link">Contact Support</NavLink></li>
                </ul>

                <div className="drawer-footer">
                  {isUserAuthenticated ? (
                    <div style={{ width: '100%' }}>
                      <div className="drawer-user-info">
                        <strong>{displayName}</strong>
                        <p>{emailDisplay}</p>
                      </div>

                      <Link
                        to="/dashboard"
                        className="btn-outline"
                        style={{ width: '100%', justifyContent: 'center', marginBottom: '10px' }}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <FiPackage /> Account Dashboard
                      </Link>

                      <button
                        className="btn-primary"
                        style={{ width: '100%', justifyContent: 'center', background: 'var(--secondary)' }}
                        onClick={handleGlobalLogout}
                      >
                        <FiLogOut /> Logout
                      </button>
                    </div>
                  ) : (
                    <SignInButton mode="modal" fallbackRedirectUrl="/" signUpFallbackRedirectUrl="/">
                      <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                        <FiUser /> Sign In / Create Account
                      </button>
                    </SignInButton>
                  )}
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <LiveSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};

export default Navbar;
