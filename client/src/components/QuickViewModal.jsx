import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FiX, FiShoppingBag, FiHeart, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { FaLeaf, FaFire } from 'react-icons/fa6';
import { CartContext } from '../context/CartContext';
import { WishlistContext } from '../context/WishlistContext';
import RatingStars from './RatingStars';

const QuickViewModal = ({ cake, isOpen, onClose }) => {
  const { addToCart } = useContext(CartContext);
  const { toggleWishlist, isInWishlist } = useContext(WishlistContext);

  const [selectedWeight, setSelectedWeight] = useState('0.5 KG');
  const [selectedFlavor, setSelectedFlavor] = useState('Chocolate');

  useEffect(() => {
    if (cake) {
      if (cake.weightOptions?.[0]?.weight) {
        setSelectedWeight(cake.weightOptions[0].weight);
      }
      if (cake.flavors?.[0]) {
        setSelectedFlavor(cake.flavors[0]);
      }
    }
  }, [cake]);

  if (!isOpen || !cake) return null;

  const isSaved = isInWishlist(cake._id);

  // Dynamic price calculation based on selected weight option modifier
  const weightObj = cake.weightOptions?.find(w => w.weight === selectedWeight);
  const weightModifier = weightObj ? weightObj.priceModifier : 0;
  const basePrice = Number(cake.price) || 0;
  const finalPrice = Math.round(basePrice + weightModifier);
  const originalMRP = Math.round(finalPrice * (1 + (cake.discount > 0 ? cake.discount : 15) / 100));

  const handleAddToCart = () => {
    addToCart(cake, {
      selectedWeight,
      selectedFlavor,
      quantity: 1
    });
    onClose();
  };

  return (
    <div className="search-modal-overlay" onClick={onClose}>
      <div className="search-box-card" style={{ maxWidth: '800px', flexDirection: 'row' }} onClick={e => e.stopPropagation()}>
        <div style={{ width: '45%', position: 'relative' }}>
          <img src={cake.images[0]} alt={cake.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <button className="icon-btn" style={{ position: 'absolute', top: 12, left: 12, background: 'white' }} onClick={() => toggleWishlist(cake)}>
            <FiHeart color={isSaved ? "var(--rose-primary)" : "var(--secondary)"} fill={isSaved ? "var(--rose-primary)" : "none"} />
          </button>
        </div>

        <div style={{ width: '55%', padding: '28px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="badge badge-eggless"><FaLeaf /> 100% Eggless</span>
            <button className="icon-btn" onClick={onClose}><FiX size={20} /></button>
          </div>

          <h3 style={{ fontSize: '1.4rem', color: 'var(--secondary)', marginBottom: '8px' }}>{cake.name}</h3>
          <div style={{ marginBottom: '12px' }}>
            <RatingStars rating={cake.rating} numReviews={cake.numReviews} />
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {cake.description}
          </p>

          {/* DYNAMIC PRICE & ORIGINAL MRP DISPLAY */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--rose-primary)' }}>
              ₹{finalPrice.toLocaleString('en-IN')}
            </span>
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
              ₹{originalMRP.toLocaleString('en-IN')}
            </span>
            <span className="badge badge-accent" style={{ background: '#28A745', color: '#FFF', padding: '3px 8px', fontSize: '0.75rem', fontWeight: 700 }}>
              {cake.discount > 0 ? `${cake.discount}% OFF` : '15% OFF'}
            </span>
          </div>

          {cake.stock === 0 ? (
            <p style={{ fontSize: '0.78rem', color: '#D9534F', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FiXCircle size={14} color="#D9534F" /> Currently Sold Out
            </p>
          ) : cake.stock !== undefined && cake.stock <= 10 ? (
            <p style={{ fontSize: '0.78rem', color: '#C0392B', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FaFire size={14} color="#C0392B" /> Hurry, Only {cake.stock} left in stock - Order soon!
            </p>
          ) : (
            <p style={{ fontSize: '0.78rem', color: '#27AE60', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FiCheckCircle size={14} color="#27AE60" /> In Stock ({cake.stock !== undefined ? cake.stock : 50} available)
            </p>
          )}

          {cake.weightOptions && cake.weightOptions.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--secondary)', display: 'block', marginBottom: '8px' }}>Select Weight:</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {cake.weightOptions.map(w => (
                  <button
                    key={w.weight}
                    type="button"
                    onClick={() => setSelectedWeight(w.weight)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '0px !important',
                      border: selectedWeight === w.weight ? '1.5px solid var(--rose-primary)' : '1.5px solid var(--border-color)',
                      background: selectedWeight === w.weight ? 'var(--rose-primary)' : 'var(--white)',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: selectedWeight === w.weight ? 'var(--white)' : 'var(--secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    {w.weight} {w.priceModifier > 0 && `(+₹${w.priceModifier})`}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: 'auto', display: 'flex', gap: '12px' }}>
            <button
              className="btn-primary"
              disabled={cake.stock === 0}
              style={{ flex: 1, justifyContent: 'center', opacity: cake.stock === 0 ? 0.6 : 1 }}
              onClick={handleAddToCart}
            >
              <FiShoppingBag /> {cake.stock === 0 ? 'Out of Stock' : `Add to Cart • ₹${finalPrice.toLocaleString('en-IN')}`}
            </button>
            <Link to={`/cakes/${cake.slug}`} className="btn-outline" onClick={onClose} style={{ padding: '12px 18px', fontSize: '0.85rem' }}>
              Full Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
