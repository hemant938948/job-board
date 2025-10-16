import React, { useEffect, useState } from 'react';
import API from '../api';

export default function JobList() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await API.get('/jobs');
        setJobs(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchJobs();
  }, []);

  const handleDelete = async (id) => {
    try {
      await API.delete(`/jobs/${id}`);
      setJobs(jobs.filter(job => job.id !== id));
    } catch (err) {
      alert('Delete failed');
    }
  };

  return (
    <div>
      <h2>All Jobs</h2>
      {jobs.length === 0 && <p>No jobs available.</p>}
      {jobs.map(job => (
        <div key={job.id} className="job-card">
          <h3>{job.title}</h3>
          <p>{job.description}</p>
          <p><b>Location:</b> {job.location}</p>
          {localStorage.getItem('token') && <button onClick={() => handleDelete(job.id)}>Delete</button>}
        </div>
      ))}
    </div>
  );
}
