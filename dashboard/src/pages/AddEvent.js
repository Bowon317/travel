import React, { useState } from 'react';
import axios from 'axios';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

function toThaiDatetime(date, time) {
  // Combine date and time, then add 7 hours for UTC+7
  if (!date || !time) return '';
  const [year, month, day] = date.split('-');
  const [hour, minute] = time.split(':');
  // JS Date uses local time, so create as UTC then add 7 hours
  const dt = new Date(Date.UTC(year, month - 1, day, hour, minute));
  dt.setHours(dt.getHours() + 7); // Add 7 hours for Thai timezone
  // Format as YYYY-MM-DD HH:mm:ss
  const pad = n => n.toString().padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}:00`;
}

const AddEvent = ({ show, onHide, onSuccess }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    // Validate
    const { title, description, startDate, startTime, endDate, endTime } = form;
    if (!title || !description || !startDate || !startTime || !endDate || !endTime) {
      setError('กรุณากรอกข้อมูลให้ครบทุกช่อง');
      return;
    }
    const start = toThaiDatetime(startDate, startTime);
    const end = toThaiDatetime(endDate, endTime);
    if (end < start) {
      setError('วันและเวลาสิ้นสุดต้องไม่ก่อนวันและเวลาเริ่มต้น');
      return;
    }
    setLoading(true);
    try {
  await axios.post('http://localhost:4000/api/events', {
        title,
        description,
        start_date: start,
        end_date: end
      });
      setForm({ title: '', description: '', startDate: '', startTime: '', endDate: '', endTime: '' });
      setError('');
      if (onSuccess) onSuccess();
      onHide();
      alert('เพิ่มกิจกรรมสำเร็จ');
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการบันทึกกิจกรรม');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide}>
      <form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>เพิ่มกิจกรรมใหม่</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <div className="alert alert-danger">{error}</div>}
          <div className="mb-2">
            <label>ชื่อกิจกรรม</label>
            <input className="form-control" name="title" value={form.title} onChange={handleChange} />
          </div>
          <div className="mb-2">
            <label>รายละเอียดกิจกรรม</label>
            <textarea className="form-control" name="description" value={form.description} onChange={handleChange} />
          </div>
          <div className="row">
            <div className="col">
              <label>วันที่เริ่ม</label>
              <input type="date" className="form-control" name="startDate" value={form.startDate} onChange={handleChange} />
            </div>
            <div className="col">
              <label>เวลาเริ่ม</label>
              <input type="time" className="form-control" name="startTime" value={form.startTime} onChange={handleChange} />
            </div>
          </div>
          <div className="row mt-2">
            <div className="col">
              <label>วันที่สิ้นสุด</label>
              <input type="date" className="form-control" name="endDate" value={form.endDate} onChange={handleChange} />
            </div>
            <div className="col">
              <label>เวลาสิ้นสุด</label>
              <input type="time" className="form-control" name="endTime" value={form.endTime} onChange={handleChange} />
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={loading}>ยกเลิก</Button>
          <Button variant="primary" type="submit" disabled={loading}>บันทึก</Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default AddEvent;
