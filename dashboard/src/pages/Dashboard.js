
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';
import { FaUsers, FaSearch, FaStar, FaCalendarAlt } from 'react-icons/fa';
import { getStats } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats().then(data => {
      setStats(data);
      setLoading(false);
    });
  }, []);

  if (loading || !stats) return <Loading />;

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <div className="row g-3 mb-4">
          <div className="col-md-3 col-6">
            <StatCard title="จำนวนผู้ใช้ทั้งหมด" value={stats.totalUsers} icon={<FaUsers />} color="primary" />
          </div>
          <div className="col-md-3 col-6">
            <StatCard title="จำนวนการค้นหาทั้งหมด" value={stats.totalSearches} icon={<FaSearch />} color="success" />
          </div>
          <div className="col-md-3 col-6">
            <StatCard title="คะแนนเฉลี่ยรีวิว" value={stats.avgRating} icon={<FaStar />} color="warning" />
          </div>
          <div className="col-md-3 col-6">
            <StatCard title="กิจกรรมที่กำลังจัด" value={stats.activeEvents} icon={<FaCalendarAlt />} color="info" />
          </div>
        </div>
        {/* You can add more real-time data visualizations here as needed */}
      </div>
    </>
  );
};

export default Dashboard;
