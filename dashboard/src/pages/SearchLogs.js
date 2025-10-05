
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import DataTable from '../components/DataTable';
import Loading from '../components/Loading';
import { getSearchLogs, deleteSearchLog } from '../services/api';

const columns = [
  { key: 'log_id', label: 'รหัส Log' },
  { key: 'user_id', label: 'รหัสผู้ใช้' },
  { key: 'query', label: 'คำค้นหา' },
  { key: 'timestamp', label: 'วัน-เวลา' }
];

const SearchLogs = () => {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSearchLogs().then(data => {
      setLogs(data);
      setLoading(false);
    });
  }, []);

  // Sort newest first
  const sorted = [...logs].sort((a, b) => b.log_id - a.log_id);
  const filtered = sorted.filter(l =>
    (!search || String(l.user_id).includes(search)) &&
    (!date || l.timestamp?.startsWith(date))
  );

  const handleDelete = async (id) => {
    if (!window.confirm('ยืนยันการลบ log นี้?')) return;
    try {
      await deleteSearchLog(id);
      setLogs(logs.filter(l => l.log_id !== id));
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการลบ log');
    }
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <h4>ประวัติการค้นหา</h4>
        <div className="row mb-3">
          <div className="col-md-4 mb-2">
            <input className="form-control" placeholder="ค้นหาด้วยรหัสผู้ใช้..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="col-md-4 mb-2">
            <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} />
          </div>
        </div>
        {loading ? <Loading /> : <DataTable columns={columns} data={filtered} actions={row => (
          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.log_id)}>ลบ</button>
        )} />}
      </div>
    </>
  );
};

export default SearchLogs;
