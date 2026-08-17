import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2, FiShoppingBag, FiArrowRight, FiCheck } from 'react-icons/fi';
import { CartContext } from '../context/CartContext';
import '../styles/cart.css';

const Cart = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    coupon,
    discountAmount,
    applyCouponCode,
    removeCoupon,
    subtotal,
    deliveryFee,
    tax,
    grandTotal
  } = useContext(CartContext);

  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponInput.trim()) {
      applyCouponCode(couponInput);
      setCouponInput('');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="section-padding" style={{ textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '500px' }}>
          <FiShoppingBag style={{ fontSize: '4rem', color: 'var(--rose-primary)', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '2rem', marginBottom: '12px', color: 'var(--secondary)' }}>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            Looks like you haven't added any eggless masterpieces to your cart yet.
          </p>
          <Link to="/cakes" className="btn-primary">
            Explore Fresh Cakes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '30px' }}>
          <span className="section-subtitle">Your Selected Delights</span>
          <h2 className="section-title">Shopping Cart</h2>
        </div>

        <div className="cart-layout-grid">
          {/* LEFT COLUMN: ITEMS LIST */}
          <div>
            {/* DESKTOP/TABLET TABLE VIEW (Visible >= 768px) */}
            <div className="cart-items-table-wrapper">
              <table className="cart-items-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map(item => (
                    <tr key={item.itemKey} className="cart-item-row">
                      <td>
                        <div className="cart-item-info-cell">
                          <img src={item.image} alt={item.name} />
                          <div>
                            <h4 style={{ fontSize: '1rem', color: 'var(--secondary)', marginBottom: '4px' }}>{item.name}</h4>
                            <span style={{ fontSize: '0.8rem', color: 'var(--rose-primary)', fontWeight: 700 }}>
                              {item.selectedWeight} • {item.selectedFlavor}
                            </span>
                            {item.customMessage && (
                              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '2px' }}>
                                Message: "{item.customMessage}"
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 600 }}>₹{item.price}</td>
                      <td>
                        <div style={{ display: 'inline-flex', border: '1.5px solid var(--border-color)', borderRadius: '0px !important' }}>
                          <button style={{ width: '30px', height: '30px', background: 'var(--bg-color)', border: 'none', fontWeight: 700 }} onClick={() => updateQuantity(item.itemKey, -1)}>-</button>
                          <span style={{ width: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700 }}>{item.quantity}</span>
                          <button style={{ width: '30px', height: '30px', background: 'var(--bg-color)', border: 'none', fontWeight: 700 }} onClick={() => updateQuantity(item.itemKey, 1)}>+</button>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--rose-primary)' }}>₹{item.price * item.quantity}</td>
                      <td>
                        <button className="icon-btn" onClick={() => removeFromCart(item.itemKey)} title="Remove Item">
                          <FiTrash2 color="var(--error)" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS VIEW (Visible < 768px) */}
            <div className="cart-mobile-items-list">
              {cartItems.map(item => (
                <div key={item.itemKey} className="cart-mobile-card">
                  <div className="cart-mobile-header">
                    <img src={item.image} alt={item.name} className="cart-mobile-img" />
                    <div className="cart-mobile-info">
                      <h4 style={{ fontSize: '1rem', color: 'var(--secondary)', marginBottom: '4px' }}>{item.name}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--rose-primary)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                        {item.selectedWeight} • {item.selectedFlavor}
                      </span>
                      {item.customMessage && (
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          Message: "{item.customMessage}"
                        </p>
                      )}
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--secondary)', display: 'block', marginTop: '4px' }}>
                        Unit Price: ₹{item.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <button className="icon-btn" onClick={() => removeFromCart(item.itemKey)} title="Remove Item">
                      <FiTrash2 color="var(--error)" />
                    </button>
                  </div>

                  <div className="cart-mobile-footer">
                    <div style={{ display: 'inline-flex', border: '1.5px solid var(--border-color)', borderRadius: '0px !important' }}>
                      <button style={{ width: '32px', height: '32px', background: 'var(--bg-color)', border: 'none', fontWeight: 700 }} onClick={() => updateQuantity(item.itemKey, -1)}>-</button>
                      <span style={{ width: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700 }}>{item.quantity}</span>
                      <button style={{ width: '32px', height: '32px', background: 'var(--bg-color)', border: 'none', fontWeight: 700 }} onClick={() => updateQuantity(item.itemKey, 1)}>+</button>
                    </div>

                    <strong style={{ fontSize: '1.1rem', color: 'var(--rose-primary)' }}>
                      Total: ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
              ))}
            </div>

            {/* CART FOOTER ACTIONS */}
            <div className="cart-actions-row">
              <Link to="/cakes" className="btn-outline" style={{ fontSize: '0.85rem' }}>
                ← Continue Shopping
              </Link>
              <button className="btn-outline" onClick={clearCart} style={{ fontSize: '0.85rem', color: 'var(--error)', borderColor: 'var(--error)' }}>
                Clear Cart
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: 100% RESPONSIVE ORDER SUMMARY SIDEBAR */}
          <div className="cart-summary-card">
            <h3 className="summary-title">Order Summary</h3>

            {/* Coupon Box */}
            <div className="coupon-box">
              {coupon ? (
                <div className="coupon-applied-badge">
                  <span>
                    <FiCheck /> Code <strong>{coupon}</strong> Applied (-₹{discountAmount})
                  </span>
                  <button onClick={removeCoupon} style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}>Remove</button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="coupon-form">
                  <input
                    type="text"
                    placeholder="Coupon Code (e.g. LUXURY20)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="form-input"
                    style={{ textTransform: 'uppercase', fontSize: '0.85rem' }}
                  />
                  <button type="submit" className="btn-secondary" style={{ padding: '10px 16px', fontSize: '0.85rem', flexShrink: 0 }}>
                    Apply
                  </button>
                </form>
              )}
            </div>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
            </div>

            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>{deliveryFee === 0 ? <strong style={{ color: 'var(--success)' }}>FREE</strong> : `₹${deliveryFee.toLocaleString('en-IN')}`}</span>
            </div>

            <div className="summary-row">
              <span>GST (5%)</span>
              <span>₹{tax.toLocaleString('en-IN')}</span>
            </div>

            {discountAmount > 0 && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>Coupon Discount</span>
                <strong>-₹{discountAmount.toLocaleString('en-IN')}</strong>
              </div>
            )}

            <div className="summary-divider" />

            <div className="summary-row" style={{ fontSize: '1.2rem' }}>
              <strong>Grand Total</strong>
              <strong style={{ color: 'var(--rose-primary)' }}>₹{grandTotal.toLocaleString('en-IN')}</strong>
            </div>

            {subtotal < 999 && (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '12px 0 20px 0', textAlign: 'center' }}>
                Add ₹{999 - subtotal} more to qualify for <strong>FREE Delivery</strong>!
              </p>
            )}

            <button
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '16px' }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout <FiArrowRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
