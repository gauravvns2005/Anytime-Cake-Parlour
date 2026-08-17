import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import RatingStars from '../components/RatingStars';
import { FiFilter, FiRefreshCw } from 'react-icons/fi';
import '../styles/cakes.css';

const Cakes = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';
  const viewParam = searchParams.get('view') || '';

  const [cakes, setCakes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(6000);
  const [selectedRating, setSelectedRating] = useState('');
  const [selectedWeight, setSelectedWeight] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    axios.get('/api/categories')
      .then(res => {
        if (res.data.success) setCategories(res.data.categories);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    let url = `/api/cakes?sort=${sort}&page=1&limit=24`;

    if (selectedCategory) url += `&category=${selectedCategory}`;
    if (selectedFlavor) url += `&flavor=${encodeURIComponent(selectedFlavor)}`;
    if (minPrice > 0) url += `&minPrice=${minPrice}`;
    if (maxPrice < 6000) url += `&maxPrice=${maxPrice}`;
    if (selectedRating) url += `&rating=${selectedRating}`;
    if (selectedWeight) url += `&weight=${encodeURIComponent(selectedWeight)}`;
    if (inStockOnly) url += `&inStock=true`;
    if (searchParam) url += `&search=${encodeURIComponent(searchParam)}`;

    axios.get(url)
      .then(res => {
        if (res.data.success) {
          setCakes(res.data.cakes);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedFlavor, minPrice, maxPrice, selectedRating, selectedWeight, inStockOnly, sort, searchParam]);

  const resetFilters = () => {
    setSelectedCategory('');
    setSelectedFlavor('');
    setMinPrice(0);
    setMaxPrice(6000);
    setSelectedRating('');
    setSelectedWeight('');
    setInStockOnly(false);
    setSearchParams({});
  };

  const flavorsList = ['Chocolate', 'Vanilla', 'Black Forest', 'Red Velvet', 'Pineapple', 'Blueberry'];
  const weightsList = ['0.5 KG', '1 KG', '2 KG', '3 KG'];

  if (viewParam === 'categories') {
    return (
      <div className="section-padding">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Browse By Category</span>
            <h2 className="section-title">Cake Categories</h2>
            <p className="section-description">Select your favorite category to view specialized eggless creations.</p>
          </div>
          <div className="category-grid">
            {categories.map(cat => (
              <CategoryCard key={cat._id} category={cat} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '20px' }}>
          <span className="section-subtitle">100% Eggless Gourmet Parlour</span>
          <h2 className="section-title">
            {searchParam
              ? `SEARCH RESULTS FOR "${searchParam.toUpperCase()}"`
              : selectedCategory
              ? `${selectedCategory.toUpperCase()} CAKES`
              : 'Explore Our Cakes'}
          </h2>
          {searchParam && (
            <div style={{ marginTop: '10px' }}>
              <button
                className="btn-outline"
                style={{ padding: '4px 12px', fontSize: '0.8rem', borderRadius: '20px' }}
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.delete('search');
                  setSearchParams(newParams);
                }}
              >
                Clear Search Filter "<strong>{searchParam}</strong>" ✕
              </button>
            </div>
          )}
        </div>

        <div className="cakes-page-layout">
          <aside className="filter-sidebar">
            <div className="filter-sidebar-header">
              <h3><FiFilter style={{ marginRight: '6px' }} /> Filters</h3>
              <button className="btn-reset-filters" onClick={resetFilters}>
                <FiRefreshCw style={{ marginRight: '4px' }} /> Reset
              </button>
            </div>

            <div className="filter-group">
              <h4 className="filter-group-title">Category</h4>
              <div className="filter-options-list">
                <label className="filter-checkbox-label">
                  <input
                    type="radio"
                    name="category"
                    checked={selectedCategory === ''}
                    onChange={() => setSelectedCategory('')}
                  />
                  <span>All Categories</span>
                </label>
                {categories.map(cat => (
                  <label key={cat._id} className="filter-checkbox-label">
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === cat.slug}
                      onChange={() => setSelectedCategory(cat.slug)}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h4 className="filter-group-title">Flavor</h4>
              <div className="filter-options-list">
                {flavorsList.map(flv => (
                  <label key={flv} className="filter-checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedFlavor === flv}
                      onChange={() => setSelectedFlavor(selectedFlavor === flv ? '' : flv)}
                    />
                    <span>{flv}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h4 className="filter-group-title">Max Price: ₹{maxPrice}</h4>
              <input
                type="range"
                min="500"
                max="6000"
                step="100"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
              />
            </div>

            <div className="filter-group">
              <label className="filter-checkbox-label">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                />
                <span style={{ fontWeight: 600 }}>In Stock Only</span>
              </label>
            </div>
          </aside>

          <main>
            <div className="cakes-toolbar">
              <span className="cakes-count">
                Showing <strong>{cakes.length}</strong> eggless cakes
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sort By:</label>
                <select
                  className="cakes-sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="popular">Most Popular</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                Baking Happiness... Loading Cakes...
              </p>
            ) : cakes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '80px 20px', background: 'var(--white)', borderRadius: 'var(--radius-md)' }}>
                <h3 style={{ marginBottom: '8px' }}>No Cakes Found</h3>
                <p style={{ marginBottom: '20px' }}>Try loosening your filters or searching for another flavor.</p>
                <button className="btn-primary" onClick={resetFilters}>Reset All Filters</button>
              </div>
            ) : (
              <div className="products-grid">
                {cakes.map(cake => (
                  <ProductCard key={cake._id} cake={cake} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Cakes;
