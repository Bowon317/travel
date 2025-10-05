
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import DataTable from '../components/DataTable';
import Loading from '../components/Loading';
import { getReviews, deleteReview } from '../services/api';

const columns = [
  { key: 'review_id', label: 'รหัสรีวิว' },
  { key: 'user_id', label: 'ผู้ใช้' },
  { key: 'place_id', label: 'รหัสสถานที่' },
  { key: 'review_text', label: 'ข้อความรีวิว' },
  { key: 'rating', label: 'คะแนน' },
  { key: 'timestamp', label: 'วัน-เวลา' }
];

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReviews().then(data => {
      setReviews(data);
      setLoading(false);
    });
  }, []);

  // Sort newest first
  const sorted = [...reviews].sort((a, b) => b.review_id - a.review_id);
  const avg = reviews.length ? (reviews.reduce((a, b) => a + (b.rating || 0), 0) / reviews.length).toFixed(2) : 0;
  const dist = [1,2,3,4,5].map(i => reviews.filter(r => r.rating === i).length);

  const handleDelete = async (id) => {
    if (!window.confirm('ยืนยันการลบรีวิวนี้?')) return;
    try {
      await deleteReview(id);
      setReviews(reviews.filter(r => r.review_id !== id));
    } catch (e) {
      alert('เกิดข้อผิดพลาดในการลบรีวิว');
      console.error(e);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <h4>รีวิวทั้งหมด</h4>
        <div className="mb-3">ค่าเฉลี่ยคะแนน: <b>{avg}</b></div>
        <div className="mb-3">
          <div>การกระจายคะแนน:</div>
          <div className="d-flex gap-2">
            {dist.map((n, i) => (
              <div key={i} className="text-center">
                <div className="badge bg-warning text-dark" style={{ fontSize: 18 }}>{i+1} ดาว</div>
                <div>{n} รายการ</div>
              </div>
            ))}
          </div>
        </div>
        {loading ? <Loading /> : <DataTable columns={columns} data={sorted} actions={row => (
          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.review_id)}>ลบ</button>
        )} />}
      </div>
    </>
  );
};

export default Reviews;
