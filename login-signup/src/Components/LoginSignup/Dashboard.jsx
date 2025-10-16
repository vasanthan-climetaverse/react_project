import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import { useAuth } from '../../Context/AuthContext';
import { authFetch } from '../../utils/authFetch';

const Dashboard = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('access');

      if (!token) {
        logout();
        navigate('/');
        return;
      }

      try {
        const response = await authFetch('http://localhost:8000/api/user/', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data);
        } else {
          setError('Session expired. Please log in again.');
          logout();
          navigate('/');
        }
      } catch (err) {
        setError('Failed to load user data.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [logout, navigate]);

  return (
    <div className='board'>
      <header className='head'>
        <div>
          <h1>My Profile</h1>
          <div className='logout'>
            <button className='button' onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      <main className="main">
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : (
          <>
            <h2>Welcome, {user.first_name || user.username}!</h2>
            <div className="user-details">
              <p><strong>Username:</strong> {user.username}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>First Name:</strong> {user.first_name}</p>
            </div>

            <div className="user-tasks">
              <h3>Your Tasks</h3>
              <h3>Meetings</h3>
            </div>
          </>
        )}
      </main>

      <footer>
        <div className='foot'>
          Contact
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
