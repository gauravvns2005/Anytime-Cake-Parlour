import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart } from 'react-icons/fi';
import { WishlistContext } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';

const Wishlist = () => {
  const { wishlist } = useContext(WishlistContext);

  if (wishlist.length === 0) {
    return (
      <div className="section-padding" style={{ textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '500px' }}>
          <FiHeart style={{ fontSize: '4rem', color: 'var(--primary)', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '2rem', marginBottom: '12px' }}>Your Wishlist is Empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            Save your favorite eggless cakes here for quick ordering during special celebrations!
          </p>
          <Link to="/cakes" className="btn-primary">
            Explore Cakes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '30px' }}>
          <span className="section-subtitle">Your Saved Favorites</span>
          <h2 className="section-title">My Wishlist ({wishlist.length})</h2>
        </div>

        <div className="products-grid">
          {wishlist.map(cake => (
            <ProductCard key={cake._id} cake={cake} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
