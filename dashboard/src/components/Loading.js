import React from 'react';

const Loading = ({ text = 'กำลังโหลด...' }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5">
    <div className="spinner-border text-primary mb-2" role="status">
      <span className="visually-hidden">{text}</span>
    </div>
    <div>{text}</div>
  </div>
);

export default Loading;
