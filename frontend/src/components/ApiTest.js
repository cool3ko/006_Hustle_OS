import React, { useState, useEffect } from 'react';
import { getApiUrl, USE_MOCK_API } from '../config';
import mockApi from '../mockApi';
import './ApiTest.css';

// Icon components
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c0-.001-.001-.001-.002-.004-.259-.997-1.651-2.996-4.998-2.996-3.346 0-4.739 1.999-4.998 2.996 0 .003-.002.003-.002.004 0 .001 0 .001.002.004.259.997 1.651 2.996 4.998 2.996 3.346 0 4.739-1.999 4.998-2.996 0-.003.002-.003.002-.004z"/>
  </svg>
);

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
  </svg>
);

const EnvelopeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1H2zm13 2.383l-4.758 2.855L15 11.114v-5.73zm-.034 6.878L9.271 8.82 8 9.583 6.728 8.82l-5.694 3.44A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.739zM1 11.114l4.758-2.876L1 5.383v5.73z"/>
  </svg>
);

const SignInIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path fillRule="evenodd" d="M10 3.5a.5.5 0 0 0-.5-.5h-8a.5.5 0 0 0-.5.5v9a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 1 1 0v2A1.5 1.5 0 0 1 9.5 14h-8A1.5 1.5 0 0 1 0 12.5v-9A1.5 1.5 0 0 1 1.5 2h8A1.5 1.5 0 0 1 11 3.5v2a.5.5 0 0 1-1 0v-2z"/>
    <path fillRule="evenodd" d="M4.146 8.354a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5H14.5a.5.5 0 0 1 0 1H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3z"/>
  </svg>
);

const SwitchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 3a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 3zm4 8a4 4 0 0 1-8 0V5a4 4 0 1 1 8 0v6zM8 0a5 5 0 0 0-5 5v6a5 5 0 0 0 10 0V5a5 5 0 0 0-5-5z"/>
    <path d="M8 13a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0-5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>
  </svg>
);

const UserPlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M1 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
    <path fillRule="evenodd" d="M13.5 5a.5.5 0 0 1 .5.5V7h1.5a.5.5 0 0 1 0 1H14v1.5a.5.5 0 0 1-1 0V8h-1.5a.5.5 0 0 1 0-1H13V5.5a.5.5 0 0 1 .5-.5z"/>
  </svg>
);

const SpinnerIcon = () => (
  <div className="spinner spinner-sm"></div>
);

const SuccessIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm.93-9.412-3.29 3.29a.75.75 0 1 1-1.06-1.06l3.82-3.82a.75.75 0 0 1 1.06 0l3.82 3.82a.75.75 0 0 1-1.06 1.06L8.93 6.588z"/>
  </svg>
);

const ApiTest = ({ token, setToken }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [formAnimation, setFormAnimation] = useState('');

  // Toggle between login and register forms with animation
  const toggleForm = () => {
    setFormAnimation('slide-out');
    
    // Reset form fields and errors
    setTimeout(() => {
      setIsRegistering(!isRegistering);
      setUsername('');
      setPassword('');
      setEmail('');
      setErrors({});
      setStatus({ type: '', message: '' });
      setFormAnimation('slide-in');
    }, 300);
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!username.trim()) {
      newErrors.username = 'Username is required';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (isRegistering && !email) {
      newErrors.email = 'Email is required';
    } else if (isRegistering && !/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setStatus({ type: 'info', message: 'Authenticating...' });
    
    try {
      if (USE_MOCK_API) {
        // Use mock API for login
        const response = await mockApi.login(username, password);
        setToken(response.token);
        setStatus({ 
          type: 'success', 
          message: 'Login successful! Redirecting to dashboard...' 
        });
        
        if (rememberMe) {
          localStorage.setItem('rememberedUsername', username);
        }
      } else {
        // Use real API
        const response = await fetch(getApiUrl('/auth/login/'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
        });

        const data = await response.json();
        
        if (response.ok) {
          setToken(data.token);
          setStatus({ 
            type: 'success', 
            message: 'Login successful! Redirecting to dashboard...' 
          });
          
          if (rememberMe) {
            localStorage.setItem('rememberedUsername', username);
          }
        } else {
          // Handle error messages from API
          let errorMessage = 'Login failed';
          if (data.non_field_errors) {
            errorMessage = data.non_field_errors.join('. ');
          } else if (data.detail) {
            errorMessage = data.detail;
          }
          
          setStatus({ 
            type: 'error', 
            message: errorMessage 
          });
        }
      }
    } catch (error) {
      setStatus({ 
        type: 'error', 
        message: `Connection error: ${error.message}` 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setStatus({ type: 'info', message: 'Creating your account...' });
    
    try {
      if (USE_MOCK_API) {
        // Use mock API for registration
        await mockApi.register(username, password, email);
        setStatus({ 
          type: 'success', 
          message: 'Registration successful! You can now log in.' 
        });
        
        // Switch to login form after successful registration
        setTimeout(() => {
          toggleForm();
        }, 1500);
      } else {
        // Use real API
        const response = await fetch(getApiUrl('/auth/register/'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password, email }),
        });

        const data = await response.json();
        
        if (response.ok) {
          setStatus({ 
            type: 'success', 
            message: 'Registration successful! You can now log in.' 
          });
          
          // Switch to login form after successful registration
          setTimeout(() => {
            toggleForm();
          }, 1500);
        } else {
          // Handle validation errors from API
          const fieldErrors = {};
          let errorMessage = 'Registration failed';
          
          if (typeof data === 'object') {
            Object.keys(data).forEach(key => {
              if (key === 'username' || key === 'email' || key === 'password') {
                fieldErrors[key] = data[key].join('. ');
              } else if (key === 'non_field_errors') {
                errorMessage = data[key].join('. ');
              }
            });
          }
          
          setErrors(fieldErrors);
          setStatus({ 
            type: 'error', 
            message: errorMessage 
          });
        }
      }
    } catch (error) {
      setStatus({ 
        type: 'error', 
        message: `Connection error: ${error.message}` 
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Load remembered username on mount
  useEffect(() => {
    const rememberedUsername = localStorage.getItem('rememberedUsername');
    if (rememberedUsername) {
      setUsername(rememberedUsername);
      setRememberMe(true);
    }
    
    // Initial animation
    setFormAnimation('slide-in');
  }, []);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-card-header">
          <div className="auth-brand">
            <div className="auth-logo">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M6 12.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5ZM3 8.062C3 6.76 4.235 5.765 5.53 5.886a26.58 26.58 0 0 0 4.94 0C11.765 5.765 13 6.76 13 8.062v1.157a.933.933 0 0 1-.765.935c-.845.147-2.34.346-4.235.346-1.895 0-3.39-.2-4.235-.346A.933.933 0 0 1 3 9.219V8.062Zm4.542-.827a.25.25 0 0 0-.217.068l-.92.9a24.767 24.767 0 0 1-1.871-.183.25.25 0 0 0-.068.495c.55.076 1.232.149 2.02.193a.25.25 0 0 0 .189-.071l.754-.736.847 1.71a.25.25 0 0 0 .404.062l.932-.97a25.286 25.286 0 0 0 1.922-.188.25.25 0 0 0-.068-.495c-.538.074-1.207.145-1.98.189a.25.25 0 0 0-.166.076l-.754.785-.842-1.7a.25.25 0 0 0-.182-.135Z"/>
                <path d="M8.5 1.866a1 1 0 1 0-1 0V3h-2A4.5 4.5 0 0 0 1 7.5V8a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1v1a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1v-.5A4.5 4.5 0 0 0 10.5 3h-2V1.866ZM14 7.5V13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5A3.5 3.5 0 0 1 5.5 4h5A3.5 3.5 0 0 1 14 7.5Z"/>
              </svg>
            </div>
            <h2>Hustle OS</h2>
          </div>
          <h3>{isRegistering ? 'Create Account' : 'Welcome Back'}</h3>
          <p className="auth-subtitle">
            {isRegistering 
              ? 'Create your account to access Hustle OS and boost your productivity.'
              : 'Sign in to your account to continue to Hustle OS dashboard.'}
          </p>
        </div>
        
        <div className={`auth-card-body ${formAnimation}`}>
          <form onSubmit={isRegistering ? handleRegister : handleLogin}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">Username</label>
              <div className="input-with-icon">
                <span className="input-icon left">
                  <UserIcon />
                </span>
                <input
                  type="text"
                  id="username"
                  className={`form-control ${errors.username ? 'error' : ''}`}
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              {errors.username && <div className="form-error">{errors.username}</div>}
            </div>
            
            {isRegistering && (
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email Address</label>
                <div className="input-with-icon">
                  <span className="input-icon left">
                    <EnvelopeIcon />
                  </span>
                  <input
                    type="email"
                    id="email"
                    className={`form-control ${errors.email ? 'error' : ''}`}
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
                {errors.email && <div className="form-error">{errors.email}</div>}
              </div>
            )}
            
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-with-icon">
                <span className="input-icon left">
                  <LockIcon />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  className={`form-control ${errors.password ? 'error' : ''}`}
                  placeholder={isRegistering ? "Create a password" : "Enter your password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
                <button 
                  type="button"
                  className="input-icon right clickable"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex="-1"
                >
                  {showPassword ? 
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M13.359 11.238l-1.722-1.722a7.001 7.001 0 0 0 1.354-2.516C12.452 5.399 10.566 4 8 4 7.022 4 6.082 4.231 5.241 4.652l-1.68-1.68-1.415 1.413 10.63 10.63 1.414-1.414zM4.227 6.217a7.016 7.016 0 0 1 2.256-1.441L5.218 3.25C3.965 3.742 2.795 4.527 1.78 5.5c1.07 1.062 2.403 1.938 3.887 2.46l-1.44-1.744zm.328 4.849l1.741-1.741c.566.152 1.165.152 1.73 0l1.741 1.741a6.034 6.034 0 0 1-1.741.24 6.035 6.035 0 0 1-2.47-.24zm4.65-2.147l1.744 1.744a7.041 7.041 0 0 0 1.322-2.164C11.515 7.184 9.935 6 8 6a5.96 5.96 0 0 0-1.33.153l1.535 1.535a2.5 2.5 0 0 1 1 2.23z"/>
                    </svg>
                    : 
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"/>
                      <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8zm8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/>
                    </svg>
                  }
                </button>
              </div>
              {errors.password && <div className="form-error">{errors.password}</div>}
            </div>
            
            {!isRegistering && (
              <div className="form-action-row">
                <div className="checkbox-container">
                  <input 
                    type="checkbox" 
                    id="remember-me" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <label htmlFor="remember-me">Remember me</label>
                </div>
                <a href="#" className="forgot-password">Forgot password?</a>
              </div>
            )}
            
            <button 
              type="submit" 
              className={`btn btn-primary btn-block auth-submit ${isLoading ? 'loading' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? <SpinnerIcon /> : isRegistering ? <UserPlusIcon /> : <SignInIcon />}
              {isRegistering ? 'Create Account' : 'Sign In'}
            </button>
          </form>
          
          {status.message && (
            <div className={`auth-message ${status.type}`}>
              {status.type === 'success' && <SuccessIcon />}
              {status.message}
            </div>
          )}
          
          <div className="auth-switch">
            <p>
              {isRegistering ? 'Already have an account?' : "Don't have an account?"}
              <button 
                type="button" 
                className="btn-link auth-switch-btn" 
                onClick={toggleForm}
                disabled={isLoading}
              >
                {isRegistering ? 'Sign In' : 'Create Account'}
              </button>
            </p>
          </div>
        </div>
      </div>
      
      {USE_MOCK_API && (
        <div className="auth-demo-notice">
          <p>
            <strong>Demo Mode:</strong> Use any username and password combination.
          </p>
        </div>
      )}
    </div>
  );
};

export default ApiTest; 