import React, { useState } from 'react';
import API from '../api';

export default function AddJob() {
  const [form, setForm] = useState({ title: '', description: '', location: '' });
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('description', form.description);
    fd.append('location', form.location);
    if (file) fd.append('resume', file);

    try {
      const res = await API.post('/jobs', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMsg('Job posted successfully!');
      console.log(res.data);
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error posting job');
    }
  };

  return (
    <div className="form-container">
      <h2>Add Job</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
        <input placeholder="Location" value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
        <textarea placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required />
        <input type="file" accept=".pdf" onChange={e => setFile(e.target.files[0])} />
        <button type="submit">Post Job</button>
      </form>
      <p>{msg}</p>
    </div>
  );
}
