import React from 'react';

const StatCard = ({ title, value, icon, color }) => (
  <div className={`card text-white bg-${color} mb-3`} style={{ minWidth: 180 }}>
    <div className="card-body d-flex align-items-center">
      <div className="me-3" style={{ fontSize: 32 }}>{icon}</div>
      <div>
        <h5 className="card-title mb-1">{title}</h5>
        <h3 className="card-text">{value}</h3>
      </div>
    </div>
  </div>
);

export default StatCard;
