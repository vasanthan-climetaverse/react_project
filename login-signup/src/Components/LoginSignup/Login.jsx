import React, { useState, useEffect } from 'react';
import './Login.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext';

import user_icon from '../Assets/person.png'; 
import password_icon from '../Assets/password.png';

const LoginSignup = () => {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const validateForm = () => {
    const errors = {};
    const { username, password } = formData;

    if (!username.trim()) {
      errors.username = 'Username is Required';
    }

    if (!password.trim()) {
      errors.password = 'Password is Required';
    } else if (password.length < 5) {
      errors.password = 'At least 5 characters required';
    }

    setErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      const { username, password } = formData;

      setLoading(true);
      try {
        const response = await fetch('http://localhost:8000/api/login/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (response.ok) {
          // Save tokens
          localStorage.setItem('access', data.access);
          localStorage.setItem('refresh', data.refresh);

          login(); // From AuthContext
          navigate('/dashboard');
        } else {
          setErrors({ general: data.detail || 'Login failed' });
        }
      } catch (error) {
        setErrors({ general: 'Something went wrong. Try again.' });
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <div className="container">
        <div className="header">
          <div className="text">Climetaverse</div>
        </div>  

        <div className="inputs">
          <div className="input">
            <img src={user_icon} alt="username" />
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your Username"
              autoComplete="off"
            />
          </div>
          <div className="errors">
            {errors.username && <span>{errors.username}</span>}
          </div>

          <div className="input">
            <img src={password_icon} alt="password" />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your Password"
            />
          </div>
          <div className="errors">
            {errors.password && <span>{errors.password}</span>}
          </div>
        </div>
        <div className='register'>
          Don't have an account?{' '}
          <span
            onClick={() => navigate('/signup')}
            style={{ color: 'green', cursor: 'pointer', textDecoration: 'underline' }}>
            Sign Up
          </span>
        </div>
        <div className="submit-container">
          <button type="submit" className="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </div>
        
        {errors.general && <div className="errors general-error">{errors.general}</div>}
      </div>
    </form>
  );
};

export default LoginSignup;
