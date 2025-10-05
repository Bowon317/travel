import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem('admin_logged_in');
    navigate('/login');
  };
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">แดชบอร์ดแอดมิน</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item"><Link className="nav-link" to="/">แดชบอร์ด</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/users">ผู้ใช้</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/search-logs">ประวัติการค้นหา</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/reviews">รีวิว</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/events">กิจกรรม</Link></li>
            
          </ul>
          <button className="btn btn-outline-light ms-auto" onClick={handleLogout}>ออกจากระบบ</button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
