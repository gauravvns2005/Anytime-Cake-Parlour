import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingBag, FiEye, FiZap, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { FaLeaf, FaFire } from 'react-icons/fa6';
import { WishlistContext } from '../context/WishlistContext';
import { CartContext } from '../context/CartContext';
import RatingStars from './RatingStars';
import QuickViewModal from './QuickViewModal';
import '../styles/productCard.css';

const ProductCard = ({ cake }) => {
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const { toggleWishlist, isInWishlist } = useContext(WishlistContext);
  const { addToCart } = useContext(CartContext);

  if (!cake) return null;

  const isSaved = isInWishlist(cake._id);

  return (
    <>
      <motion.div
        className="product-card"
        whileHover={{ y: -6 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <div className="product-card-img-wrapper">
          <img src={cake.images[0]} alt={cake.name} className="product-card-img" />

          <div className="product-card-badges">
            <span className="badge-luxury badge-eggless">
              <FaLeaf color="#2ECC71" size={11} /> 100% EGGLESS
            </span>

            {cake.stock === 0 ? (
              <span className="badge-luxury badge-sold-out">
                <FiXCircle size={11} /> SOLD OUT
              </span>
            ) : cake.stock !== undefined && cake.stock <= 10 ? (
              <span className="badge-luxury badge-low-stock">
                <FiZap size={11} /> ONLY {cake.stock} LEFT!
              </span>
            ) : cake.discount > 0 ? (
              <span className="badge-luxury badge-discount">
                {cake.discount}% OFF
              </span>
            ) : null}

            {cake.isBestSeller && (
              <span className="badge-luxury badge-bestseller">
                ★ BEST SELLER
              </span>
            )}
          </div>

          <button
            className={`fav-btn ${isSaved ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(cake);
            }}
            title={isSaved ? 'Remove from Wishlist' : 'Add to Wishlist'}
          >
            <FiHeart fill={isSaved ? "var(--rose-primary)" : "none"} />
          </button>

          <div className="quick-view-overlay">
            <button className="btn-quick-view" onClick={() => setQuickViewOpen(true)}>
              <FiEye style={{ marginRight: '4px' }} /> Quick View
            </button>
          </div>
        </div>

        <div className="product-card-content">
          <div style={{ marginBottom: '6px' }}>
            <RatingStars rating={cake.rating || 5} numReviews={cake.numReviews} />
          </div>

          <Link to={`/cakes/${cake.slug}`}>
            <h3 className="product-card-title">{cake.name}</h3>
          </Link>

          <p className="product-card-desc">{cake.description}</p>

          {cake.stock === 0 ? (
            <p style={{ fontSize: '0.74rem', color: '#D9534F', fontWeight: 700, margin: '2px 0 8px 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FiXCircle size={13} color="#D9534F" /> Currently Sold Out
            </p>
          ) : cake.stock !== undefined && cake.stock <= 10 ? (
            <p style={{ fontSize: '0.74rem', color: '#C0392B', fontWeight: 700, margin: '2px 0 8px 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FaFire size={13} color="#C0392B" /> Only {cake.stock} left in stock - Order Soon!
            </p>
          ) : (
            <p style={{ fontSize: '0.74rem', color: '#27AE60', fontWeight: 600, margin: '2px 0 8px 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FiCheckCircle size={13} color="#27AE60" /> In Stock ({cake.stock !== undefined ? cake.stock : 50} available)
            </p>
          )}

          {(() => {
            const oneKgOption = cake.weightOptions?.find(w => w.weight === '1 KG');
            const cardPrice = oneKgOption ? (oneKgOption.price || (cake.price + (oneKgOption.priceModifier || 0))) : cake.price;
            const originalMRP = Math.round(cardPrice * (1 + (cake.discount > 0 ? cake.discount : 15) / 100));

            return (
              <div className="product-card-footer">
                <div className="price-box" style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
                  <span className="current-price" style={{ fontWeight: 800, color: 'var(--rose-primary)', fontSize: '1.15rem' }}>
                    ₹{Number(cardPrice).toLocaleString('en-IN')}
                    <small style={{ fontSize: '0.72rem', color: 'var(--secondary)', marginLeft: '4px', fontWeight: 700 }}>(1 KG)</small>
                  </span>
                  <span className="original-price" style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    ₹{Number(originalMRP).toLocaleString('en-IN')}
                  </span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#28A745', background: 'rgba(40, 167, 69, 0.1)', padding: '2px 5px', borderRadius: '2px' }}>
                    {cake.discount > 0 ? `${cake.discount}% OFF` : '15% OFF'}
                  </span>
                </div>

                <button
                  className="btn-add-cart"
                  disabled={cake.stock === 0}
                  onClick={() => addToCart(cake)}
                  style={cake.stock === 0 ? { opacity: 0.5, cursor: 'not-allowed', background: '#888' } : {}}
                >
                  <FiShoppingBag /> {cake.stock === 0 ? 'Sold Out' : 'Add'}
                </button>
              </div>
            );
          })()}
        </div>
      </motion.div>

      <QuickViewModal
        cake={cake}
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
      />
    </>
  );
};

export default ProductCard;
