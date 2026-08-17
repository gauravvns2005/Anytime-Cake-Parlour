import React from 'react';

const StatCard = ({ title, value, icon: Icon, bg, color }) => {
  return (
    <div className="stat-card">
      <div className="stat-icon-wrapper" style={{ background: bg || 'rgba(232, 93, 117, 0.12)', color: color || 'var(--primary)' }}>
        {Icon && <Icon />}
      </div>
      <div>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-gray)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>{title}</span>
        <h3 style={{ fontSize: '1.6rem', color: 'var(--secondary)', margin: '2px 0 0 0' }}>{value}</h3>
      </div>
    </div>
  );
};

export default StatCard;
