import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiX, FiArrowRight, FiStar, FiTrendingUp } from 'react-icons/fi';

const LiveSearch = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const popularTags = [
    'Belgian Chocolate',
    'Birthday Cakes',
    'Fresh Strawberry',
    'Designer Cupcakes',
    'Red Velvet',
    'French Macarons'
  ];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/cakes?search=${encodeURIComponent(query)}&limit=6`);
        if (res.data.success) {
          setResults(res.data.cakes);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSelectCake = (slug) => {
    onClose();
    navigate(`/cakes/${slug}`);
  };

  const handleViewAllResults = () => {
    onClose();
    navigate(`/cakes?search=${encodeURIComponent(query)}`);
  };

  return (
    <div className="search-modal-overlay" onClick={onClose}>
      <div className="search-box-card" onClick={(e) => e.stopPropagation()}>
        <form
          className="search-header"
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) handleViewAllResults();
          }}
        >
          <FiSearch size={22} className="search-input-icon" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search by Cake Name, Flavor (Chocolate, Vanilla...), Occasion..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button type="button" className="clear-query-btn" onClick={() => setQuery('')} title="Clear Search">
              <FiX size={16} />
            </button>
          )}
          <button type="button" className="search-close-btn" onClick={onClose} title="Close (ESC)">
            <FiX size={18} />
          </button>
        </form>

        <div className="search-results-list">
          {!query.trim() && (
            <div className="popular-searches-box">
              <div className="popular-searches-title">
                <FiTrendingUp style={{ color: 'var(--rose-primary)' }} /> Popular Searches
              </div>
              <div className="popular-tags-list">
                {popularTags.map((tag, idx) => (
                  <button
                    key={idx}
                    className="popular-tag-btn"
                    onClick={() => setQuery(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading && (
            <div className="search-loading-box">
              <p>Searching freshly baked delights...</p>
            </div>
          )}

          {!loading && query.trim() !== '' && results.length === 0 && (
            <div className="search-empty-box">
              <p>No eggless cakes found matching "<strong>{query}</strong>".</p>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Try searching for 'Chocolate', 'Truffle', or 'Birthday'.</span>
            </div>
          )}

          {!loading && results.map((cake) => (
            <div key={cake._id} className="search-item" onClick={() => handleSelectCake(cake.slug)}>
              <img
                src={cake.images[0] || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=300'}
                alt={cake.name}
              />
              <div className="search-item-info">
                <h4>{cake.name}</h4>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem', padding: '2px 6px' }}>100% Eggless</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {cake.flavors?.join(', ')} • {cake.category?.name || 'Cake'}
                  </span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="search-item-price">₹{cake.price}</span>
                {cake.rating && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.75rem', color: 'var(--caramel-accent)', justifyContent: 'flex-end', marginTop: '2px' }}>
                    <FiStar fill="var(--caramel-accent)" size={11} /> {cake.rating}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {query.trim() !== '' && (
          <div className="search-footer-bar">
            <button className="search-view-all-btn" onClick={handleViewAllResults}>
              View all results for "{query}" <FiArrowRight />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveSearch;
