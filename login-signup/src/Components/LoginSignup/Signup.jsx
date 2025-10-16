import React, { useState, useEffect } from 'react';
import './Login.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext';

import person_icon from '../Assets/person.png';
import email_icon from '../Assets/email.png';
import password_icon from '../Assets/password.png';

const Signup = () => {
  const navigate = useNavigate();
const { isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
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
    const { name, username, email, password, confirmPassword } = formData;

    if (!name.trim()) errors.name = 'Name is required';
    if (!username.trim()) errors.username = 'Username is required';

    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Invalid Email Address';
    }

    if (!password.trim()) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    if (!confirmPassword.trim()) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords don't match";
    }

    setErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignup = async (e) => {
  e.preventDefault();
  if (validateForm()) {
    const { name, username, email, password, confirmPassword } = formData;

    setLoading(true);
    try {
      // 1. Register the user
      const signupResponse = await fetch('http://localhost:8000/api/signup/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          email,
          first_name: name,
          password,
          re_password: confirmPassword,
        }),
      });

      const signupData = await signupResponse.json();

      if (signupResponse.ok) {
        navigate('/'); // Go back to login page
      } else {
        // Show Django form errors
        const errorMsg =
          signupData.username?.[0] ||
          signupData.email?.[0] ||
          signupData.password?.[0] ||
          signupData.non_field_errors?.[0] ||
          'Signup failed';
        setErrors({ general: errorMsg });
      }
    } catch (error) {
      setErrors({ general: 'Something went wrong. Please try again.' });
    } finally {
      setLoading(false);
    }
  }
};


  return (
    <form onSubmit={handleSignup}>
      <div className="container">
        <div className="header">
          <div className="text">Climetaverse - Sign Up</div>
        </div>


        <div className="inputs">
          <div className="input">
            <img src={person_icon} alt="name" />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your Name"
            />
          </div>
          <div className="errors">{errors.name && <span>{errors.name}</span>}</div>

          <div className="input">
            <img src={person_icon} alt="username" />
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your Username"
            />
          </div>
          <div className="errors">{errors.username && <span>{errors.username}</span>}</div>

          <div className="input">
            <img src={email_icon} alt="email" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your Email"
            />
          </div>
          <div className="errors">{errors.email && <span>{errors.email}</span>}</div>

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
          <div className="errors">{errors.password && <span>{errors.password}</span>}</div>

          <div className="input">
            <img src={password_icon} alt="confirm password" />
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your Password"
            />
          </div>
          <div className="errors">
            {errors.confirmPassword && <span>{errors.confirmPassword}</span>}
          </div>
        </div>
          <div className='register'>
          Already have an account?{' '}
          <span
            onClick={() => navigate('/')}
            style={{ color: 'green', cursor: 'pointer', textDecoration: 'underline' }}>
            Login
          </span>
        </div>

        <div className="submit-container">
          <button type="submit" className="submit" disabled={loading}>
            {loading ? 'Signing Up...' : 'Sign Up'}
          </button>
        </div>
      
                {errors.general && <div className="errors general-error">{errors.general}</div>}

      </div>
    </form>
  );
};

export default Signup;
