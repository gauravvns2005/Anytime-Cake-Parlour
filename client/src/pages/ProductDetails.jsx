import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaLeaf, FaTruck, FaStore, FaClock, FaHeart, FaStar, FaFire } from 'react-icons/fa6';
import { FiShoppingBag, FiCheckCircle, FiXCircle, FiHeart, FiZap } from 'react-icons/fi';
import { SignInButton, useUser } from '@clerk/clerk-react';
import { CartContext } from '../context/CartContext';
import { WishlistContext } from '../context/WishlistContext';
import { AuthContext } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';
import ProductCard from '../components/ProductCard';
import '../styles/productDetails.css';

const ProductDetails = () => {
  const { slug } = useParams();
  const [cake, setCake] = useState(null);
  const [relatedCakes, setRelatedCakes] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedWeight, setSelectedWeight] = useState('0.5 KG');
  const [selectedFlavor, setSelectedFlavor] = useState('Chocolate');
  const [customMessage, setCustomMessage] = useState('');
  const [addons, setAddons] = useState({
    greetingCard: false,
    candles: false,
    knife: false,
    extraChocolate: false
  });
  const [quantity, setQuantity] = useState(1);

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  const { addToCart } = useContext(CartContext);
  const { toggleWishlist, isInWishlist } = useContext(WishlistContext);
  const { user } = useContext(AuthContext);
  const { isSignedIn } = useUser();

  const isUserAuthenticated = isSignedIn || !!user;

  useEffect(() => {
    setLoading(true);
    axios.get(`/api/cakes/${slug}`)
      .then(res => {
        if (res.data.success) {
          setCake(res.data.cake);
          setRelatedCakes(res.data.relatedCakes);
          if (res.data.cake.weightOptions?.length > 0) {
            const has1Kg = res.data.cake.weightOptions.find(w => w.weight === '1 KG');
            setSelectedWeight(has1Kg ? '1 KG' : res.data.cake.weightOptions[0].weight);
          }
          if (res.data.cake.flavors?.[0]) {
            setSelectedFlavor(res.data.cake.flavors[0]);
          }
          fetchReviews(res.data.cake._id);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [slug]);

  const fetchReviews = (cakeId) => {
    axios.get(`/api/reviews/cake/${cakeId}`)
      .then(res => {
        if (res.data.success) setReviews(res.data.reviews);
      })
      .catch(err => console.error(err));
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!isUserAuthenticated) {
      return toast.error('Please sign in to leave a review for this cake!');
    }
    if (!newComment || newComment.trim().length < 5) {
      return toast.error('Please write a review comment (at least 5 characters)');
    }
    try {
      const res = await axios.post('/api/reviews', {
        cakeId: cake._id,
        rating: newRating,
        comment: newComment,
        userName: user ? user.name : 'Verified Customer'
      });
      if (res.data.success) {
        toast.success('Thank you for your review!');
        setNewComment('');
        fetchReviews(cake._id);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  if (loading || !cake) {
    return <p style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Baking Happiness... Loading Cake Details...</p>;
  }

  const isSaved = isInWishlist(cake._id);

  const weightObj = cake.weightOptions?.find(w => w.weight === selectedWeight);
  const weightUnitPrice = weightObj ? (weightObj.price || (Number(cake.price) + (weightObj.priceModifier || 0))) : Number(cake.price);
  let addonTotal = 0;
  if (addons.greetingCard) addonTotal += 49;
  if (addons.candles) addonTotal += 29;
  if (addons.knife) addonTotal += 19;
  if (addons.extraChocolate) addonTotal += 99;

  const finalUnitPrice = Math.round(weightUnitPrice + addonTotal);

  const handleAddToCart = () => {
    addToCart(cake, {
      selectedWeight,
      selectedFlavor,
      customMessage,
      addons,
      quantity
    });
  };

  return (
    <div className="section-padding">
      <div className="container">
        {/* Breadcrumb Navigation */}
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
          <Link to="/">Home</Link> / <Link to="/cakes">Cakes</Link> / <span style={{ color: 'var(--secondary)', fontWeight: 600 }}>{cake.name}</span>
        </div>

        {/* 2-COLUMN MAIN PRODUCT SHOWCASE LAYOUT */}
        <div className="product-details-grid">
          {/* LEFT COLUMN: STICKY IMAGE GALLERY SHOWCASE */}
          <div className="gallery-showcase">
            <div className="main-image-wrapper">
              <img
                src={cake.images[activeImage] || cake.images[0]}
                alt={cake.name}
                className="main-detail-img"
              />
              
              {/* Overlay Badges */}
              <div className="image-overlay-badges">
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

              {/* Wishlist Heart Overlay Button */}
              <button
                className={`gallery-fav-btn ${isSaved ? 'active' : ''}`}
                onClick={() => toggleWishlist(cake)}
                title={isSaved ? 'Remove from Wishlist' : 'Add to Wishlist'}
              >
                <FiHeart
                  size={20}
                  color={isSaved ? "#E85D75" : "#1E1215"}
                  fill={isSaved ? "#E85D75" : "none"}
                />
              </button>
            </div>

            {/* Thumbnail Gallery Row */}
            {cake.images && cake.images.length > 1 && (
              <div className="thumbnails-grid">
                {cake.images.map((imgUrl, i) => (
                  <button
                    key={i}
                    className={`thumb-btn ${activeImage === i ? 'active' : ''}`}
                    onClick={() => setActiveImage(i)}
                  >
                    <img src={imgUrl} alt={`Thumbnail ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: PRODUCT INFO & CUSTOMIZATION */}
          <div className="product-details-content">
            {/* Title & Rating */}
            <div className="details-header">
              <h1 className="details-title">{cake.name}</h1>
              <div className="details-rating-row">
                <RatingStars rating={cake.rating || 5} numReviews={reviews.length || cake.numReviews} />
                <span className="reviews-count-link">({reviews.length || cake.numReviews || 12} Customer Reviews)</span>
              </div>
            </div>

            {/* Price Box */}
            <div className="details-price-box">
              <div className="price-values">
                <span className="final-price-text">
                  ₹{(finalUnitPrice * quantity).toLocaleString('en-IN')}
                </span>
                <span className="mrp-price-text">
                  ₹{Math.round((finalUnitPrice * quantity) * (1 + (cake.discount > 0 ? cake.discount : 15) / 100)).toLocaleString('en-IN')}
                </span>
                <span className="badge badge-accent discount-badge">
                  {cake.discount > 0 ? `${cake.discount}% OFF` : '15% SPECIAL OFFER'}
                </span>
              </div>
              <span className="tax-inclusive-text">Inclusive of all taxes & gourmet luxury packaging</span>
            </div>

            {/* Stock Status Alert Banner */}
            <div className={`details-stock-banner ${cake.stock === 0 ? 'out' : cake.stock <= 10 ? 'low' : 'in'}`}>
              {cake.stock === 0 ? (
                <>
                  <FiXCircle size={22} color="#721C24" />
                  <div>
                    <strong>Currently Out of Stock</strong>
                    <span>This bakery creation is temporarily sold out. Check back soon for fresh batches!</span>
                  </div>
                </>
              ) : cake.stock !== undefined && cake.stock <= 10 ? (
                <>
                  <FaFire size={22} color="#C0392B" />
                  <div>
                    <strong>Hurry, Only {cake.stock} left in stock - Order soon!</strong>
                    <span>High demand item! Baking slot capacity is almost full.</span>
                  </div>
                </>
              ) : (
                <>
                  <FiCheckCircle size={20} color="#27AE60" />
                  <div>
                    <strong>In Stock ({cake.stock !== undefined ? cake.stock : 50} available for immediate baking)</strong>
                    <span>Fresh 100% eggless batch ready for delivery slot.</span>
                  </div>
                </>
              )}
            </div>

            {/* Description & Ingredients */}
            <div className="details-description-box">
              <p className="description-paragraph">{cake.description}</p>
              {cake.ingredients && cake.ingredients.length > 0 && (
                <div className="ingredients-row">
                  <strong className="ingredients-label">Key Ingredients:</strong>
                  <div className="ingredients-tags">
                    {cake.ingredients.map((ing, idx) => (
                      <span key={idx} className="ingredient-tag">{ing}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* CUSTOMIZATION OPTIONS CARD */}
            <div className="customization-card">
              <h3 className="customization-card-title">Customize Your Bakery Order</h3>

              {/* 1. Weight Selection */}
              {cake.weightOptions && cake.weightOptions.length > 0 && (
                <div className="custom-option-section">
                  <label className="option-title">1. Select Cake Weight (KG)</label>
                  <div className="options-pill-group">
                    {cake.weightOptions.map(w => {
                      const wPrice = w.price || (Number(cake.price) + (w.priceModifier || 0));
                      return (
                        <button
                          key={w.weight}
                          type="button"
                          className={`option-pill ${selectedWeight === w.weight ? 'active' : ''}`}
                          onClick={() => setSelectedWeight(w.weight)}
                        >
                          <span className="weight-val">{w.weight}</span>
                          <span className="weight-mod" style={{ marginLeft: '4px', fontWeight: 700 }}>
                            ₹{Number(wPrice).toLocaleString('en-IN')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Flavor Selection */}
              {cake.flavors && cake.flavors.length > 0 && (
                <div className="custom-option-section">
                  <label className="option-title">2. Select Gourmet Flavor</label>
                  <div className="options-pill-group">
                    {cake.flavors.map(f => (
                      <button
                        key={f}
                        type="button"
                        className={`option-pill ${selectedFlavor === f ? 'active' : ''}`}
                        onClick={() => setSelectedFlavor(f)}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Custom Message On Cake */}
              <div className="custom-option-section">
                <label className="option-title">3. Custom Message On Cake (Optional)</label>
                <input
                  type="text"
                  maxLength={30}
                  placeholder="e.g. Happy Birthday Aanya! 🎉 (Max 30 chars)"
                  className="form-input custom-msg-input"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                />
              </div>

              {/* 4. Complementary Add-ons */}
              <div className="custom-option-section" style={{ marginBottom: 0 }}>
                <label className="option-title">4. Complementary Add-ons</label>
                <div className="addons-grid">
                  <label className={`addon-checkbox-card ${addons.greetingCard ? 'active' : ''}`}>
                    <input
                      type="checkbox"
                      checked={addons.greetingCard}
                      onChange={(e) => setAddons({ ...addons, greetingCard: e.target.checked })}
                    />
                    <span>Greeting Card (+₹49)</span>
                  </label>
                  <label className={`addon-checkbox-card ${addons.candles ? 'active' : ''}`}>
                    <input
                      type="checkbox"
                      checked={addons.candles}
                      onChange={(e) => setAddons({ ...addons, candles: e.target.checked })}
                    />
                    <span>Sparkling Candles (+₹29)</span>
                  </label>
                  <label className={`addon-checkbox-card ${addons.knife ? 'active' : ''}`}>
                    <input
                      type="checkbox"
                      checked={addons.knife}
                      onChange={(e) => setAddons({ ...addons, knife: e.target.checked })}
                    />
                    <span>Cake Knife (+₹19)</span>
                  </label>
                  <label className={`addon-checkbox-card ${addons.extraChocolate ? 'active' : ''}`}>
                    <input
                      type="checkbox"
                      checked={addons.extraChocolate}
                      onChange={(e) => setAddons({ ...addons, extraChocolate: e.target.checked })}
                    />
                    <span>Extra Chocolate (+₹99)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* ACTION BAR (QUANTITY & ADD TO CART CTA) */}
            <div className="details-action-bar">
              <div className="quantity-selector">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >-</button>
                <span className="qty-val">{quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity(quantity + 1)}
                >+</button>
              </div>

              <button
                className="btn-primary main-add-cart-btn"
                disabled={cake.stock === 0}
                onClick={handleAddToCart}
              >
                <FiShoppingBag size={20} />
                {cake.stock === 0 ? 'Currently Out of Stock' : `Add To Cart • ₹${(finalUnitPrice * quantity).toLocaleString('en-IN')}`}
              </button>
            </div>
          </div>
        </div>

        {/* REVIEWS SECTION */}
        <div className="reviews-section">
          <h3 style={{ fontSize: '1.5rem', marginBottom: '20px', color: 'var(--secondary)' }}>
            Customer Reviews ({reviews.length})
          </h3>

          {isUserAuthenticated ? (
            <form onSubmit={handleAddReview} style={{ marginBottom: '30px', padding: '20px', background: 'var(--bg-color)', border: '1.5px solid var(--border-color)', borderRadius: '0px !important' }}>
              <h4 style={{ marginBottom: '10px' }}>Write a Customer Review</h4>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <FaStar
                    key={star}
                    size={20}
                    color={star <= newRating ? "#F4C542" : "#DDD"}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setNewRating(star)}
                  />
                ))}
              </div>
              <textarea
                rows={3}
                required
                placeholder="Share your experience with this eggless cake creation..."
                className="form-textarea"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <button type="submit" className="btn-primary" style={{ marginTop: '12px', padding: '9px 22px', fontSize: '0.8rem' }}>
                Submit Review
              </button>
            </form>
          ) : (
            <div style={{ marginBottom: '30px', padding: '20px 24px', background: 'var(--blush-surface)', border: '1.5px solid var(--border-color)', borderRadius: '0px !important', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h4 style={{ fontSize: '1.05rem', color: 'var(--secondary)', marginBottom: '4px' }}>Want to leave a review?</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Only signed-in customers can submit reviews for our gourmet cakes.</p>
              </div>
              <SignInButton mode="modal" fallbackRedirectUrl={window.location.pathname}>
                <button className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.8rem' }}>
                  Sign In To Write Review
                </button>
              </SignInButton>
            </div>
          )}

          {reviews.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No reviews yet. Be the first to review this eggless creation!</p>
          ) : (
            reviews.map(r => (
              <div key={r._id} className="review-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <strong>{r.userName}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <RatingStars rating={r.rating} />
                <p style={{ marginTop: '8px', fontSize: '0.9rem' }}>{r.comment}</p>
              </div>
            ))
          )}
        </div>

        {/* RELATED PRODUCTS */}
        {relatedCakes.length > 0 && (
          <div style={{ marginTop: '60px' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--secondary)' }}>You Might Also Love</h3>
            <div className="products-grid">
              {relatedCakes.map(rc => (
                <ProductCard key={rc._id} cake={rc} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
