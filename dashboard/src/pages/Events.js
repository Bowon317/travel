
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import DataTable from '../components/DataTable';
import AddEvent from './AddEvent';
import Loading from '../components/Loading';
import { getAdminEvents, createAdminEvent, updateAdminEvent, deleteAdminEvent } from '../services/api';

const columns = [
  { key: 'event_id', label: 'รหัสกิจกรรม' },
  { key: 'title', label: 'ชื่อกิจกรรม' },
  { key: 'description', label: 'รายละเอียด' },
  { key: 'start_date', label: 'วันที่เริ่ม' },
  { key: 'end_date', label: 'วันที่สิ้นสุด' }
];

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', start_date: '', end_date: '' });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    getAdminEvents().then(data => {
      setEvents(data);
      setLoading(false);
    });
  }, []);

  const openAdd = () => setShowModal(true);
  const openEdit = (row) => {
    // Convert start_date and end_date to yyyy-MM-dd for input type=date
    const toDateInput = (d) => {
      if (!d) return '';
      // Accept both Date object and string
      const date = typeof d === 'string' ? new Date(d) : d;
      if (isNaN(date.getTime())) return '';
      return date.toISOString().slice(0, 10);
    };
    setForm({
      ...row,
      start_date: toDateInput(row.start_date),
      end_date: toDateInput(row.end_date)
    });
    setEditId(row.event_id);
    setShowModal(true);
  };
  const normalizeDate = (dateStr, isEnd = false) => {
  if (!dateStr) return '';
  return isEnd ? `${dateStr} 23:59:59` : `${dateStr} 00:00:00`;
};

const handleSave = async () => {
  const payload = {
    ...form,
    start_date: normalizeDate(form.start_date, false),
    end_date: normalizeDate(form.end_date, true)
  };

  if (editId) {
    const updated = await updateAdminEvent(editId, payload);
    setEvents(events.map(e => e.event_id === editId ? updated : e));
  } else {
    const newEvent = await createAdminEvent(payload);
    setEvents([newEvent, ...events]);
  }
  setShowModal(false);
};  const handleDelete = async (id) => {
    if (!window.confirm('ยืนยันการลบกิจกรรมนี้?')) return;
    try {
      await deleteAdminEvent(id);
      setEvents(events.filter(e => e.event_id !== id));
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการลบกิจกรรม');
    }
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4>กิจกรรม/โปรโมชั่น</h4>
          <button className="btn btn-success" onClick={openAdd}>เพิ่มกิจกรรม</button>
        </div>
        {loading ? <Loading /> : <DataTable columns={columns} data={events} actions={row => (
          <>
            <button className="btn btn-sm btn-primary me-2" onClick={() => openEdit(row)}>แก้ไข</button>
            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.event_id)}>ลบ</button>
          </>
        )} />}
        <AddEvent show={showModal} onHide={() => setShowModal(false)} onSuccess={() => {
          setLoading(true);
          getAdminEvents().then(data => {
            setEvents(data);
            setLoading(false);
          });
        }} />
      </div>
    </>
  );
};

export default Events;
