import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const RatingStars = ({ rating = 5, numReviews = null }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) {
      stars.push(<FaStar key={i} color="#F4C542" />);
    } else if (rating >= i - 0.5) {
      stars.push(<FaStarHalfAlt key={i} color="#F4C542" />);
    } else {
      stars.push(<FaRegStar key={i} color="#D1D1D1" />);
    }
  }

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}>
      {stars}
      <span style={{ marginLeft: '4px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--secondary)' }}>
        {rating}
      </span>
      {numReviews !== null && (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({numReviews})</span>
      )}
    </div>
  );
};

export default RatingStars;
