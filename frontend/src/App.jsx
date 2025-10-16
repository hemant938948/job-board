
import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Signup from './components/Signup.jsx';
import Login from './components/Login.jsx';
import JobList from './components/JobList.jsx';
import AddJob from './components/AddJob.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import './styles.css';

function App() {
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <BrowserRouter>
      {/* Navigation */}
      <nav className="nav">
        <Link to="/">Jobs</Link>
        <Link to="/AddJob">Add Job</Link>
        <Link to="/Signup">Signup</Link>
        <Link to="/Login">Login</Link>
        <button onClick={handleLogout}>Logout</button>
      </nav>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<JobList />} />
        <Route path="/Signup" element={<Signup />} />
        <Route path="/Login" element={<Login />} />
        <Route
          path="/add"
          element={
            <PrivateRoute>
              <AddJob />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
