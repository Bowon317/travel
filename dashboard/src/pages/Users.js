
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import DataTable from '../components/DataTable';
import Loading from '../components/Loading';
import { getUsers, deleteUser } from '../services/api';

const columns = [
  { key: 'user_id', label: 'รหัสผู้ใช้' },
  { key: 'line_user_id', label: 'LINE User ID' },
  { key: 'name', label: 'ชื่อ' },
  { key: 'last_active', label: 'ใช้งานล่าสุด' }
];

const Users = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUsers().then(data => {
      setUsers(data);
      setLoading(false);
    });
  }, []);

  // Sort newest first
  const sorted = [...users].sort((a, b) => b.user_id - a.user_id);
  const filtered = sorted.filter(u =>
    u.name?.includes(search) ||
    u.line_user_id?.includes(search) ||
    String(u.user_id).includes(search)
  );

  const handleDelete = async (id) => {
    if (!window.confirm('ยืนยันการลบผู้ใช้นี้?')) return;
    try {
      await deleteUser(id);
      setUsers(users.filter(u => u.user_id !== id));
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการลบผู้ใช้');
    }
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <h4>ผู้ใช้ทั้งหมด</h4>
        <div className="mb-3">
          <input className="form-control" placeholder="ค้นหาผู้ใช้..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {loading ? <Loading /> : <DataTable columns={columns} data={filtered} actions={row => (
          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.user_id)}>ลบ</button>
        )} />}
      </div>
    </>
  );
};

export default Users;
