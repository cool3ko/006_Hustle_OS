import React, { useState } from 'react';
import { getApiUrl, USE_MOCK_API } from '../config';
import mockApi from '../mockApi';

// Icon components
const UserIcon = () => (
  <i className="icon fa-solid fa-user"></i>
);

const LockIcon = () => (
  <i className="icon fa-solid fa-lock"></i>
);

const EnvelopeIcon = () => (
  <i className="icon fa-solid fa-envelope"></i>
);

const SignInIcon = () => (
  <i className="icon fa-solid fa-sign-in-alt"></i>
);

const SwitchIcon = () => (
  <i className="icon fa-solid fa-repeat"></i>
);

const ApiIcon = () => (
  <i className="icon fa-solid fa-cloud"></i>
);

const UserPlusIcon = () => (
  <i className="icon fa-solid fa-user-plus"></i>
);

const ApiTest = () => {
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [status, setStatus] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setStatus('Loading...');
    
    try {
      if (USE_MOCK_API) {
        // Use mock API for login
        const response = await mockApi.login(username, password);
        setToken(response.token);
        setStatus('Login successful! Mock token received.');
        localStorage.setItem('token', response.token);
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
          setStatus('Login successful! Token received.');
          localStorage.setItem('token', data.token);
        } else {
          setStatus(`Login failed: ${JSON.stringify(data)}`);
        }
      }
    } catch (error) {
      setStatus(`Error: ${error.message}`);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setStatus('Loading...');
    
    try {
      if (USE_MOCK_API) {
        // Use mock API for registration
        await mockApi.register(username, password, email);
        setStatus('Registration successful! You can now log in.');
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
          setStatus('Registration successful! You can now log in.');
        } else {
          setStatus(`Registration failed: ${JSON.stringify(data)}`);
        }
      }
    } catch (error) {
      setStatus(`Error: ${error.message}`);
    }
  };

  const handleApiTest = async () => {
    setStatus('Testing API...');
    
    try {
      if (USE_MOCK_API) {
        // Mock API test
        const tasks = await mockApi.getTasks();
        setStatus(`Mock API test successful! Retrieved ${tasks.length} tasks.`);
      } else {
        // Real API test
        const response = await fetch(getApiUrl('/tasks/tasks/'), {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await response.json();
        
        if (response.ok) {
          setStatus(`API test successful! Response: ${JSON.stringify(data)}`);
        } else {
          setStatus(`API test failed: ${JSON.stringify(data)}`);
        }
      }
    } catch (error) {
      setStatus(`Error: ${error.message}`);
    }
  };

  return (
    <div>
      <h1>Authentication</h1>
      
      <div className="card">
        <div className="card-header">
          <h2>{isRegistering ? 'Create Account' : 'Login'}</h2>
          <button 
            className="btn btn-secondary"
            onClick={() => setIsRegistering(!isRegistering)}
          >
            <SwitchIcon />
            {isRegistering ? 'Switch to Login' : 'Switch to Register'}
          </button>
        </div>
        
        <form onSubmit={isRegistering ? handleRegister : handleLogin}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control with-icon"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <span className="form-icon"><UserIcon /></span>
          </div>
          
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control with-icon"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="form-icon"><LockIcon /></span>
          </div>
          
          {isRegistering && (
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control with-icon"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <span className="form-icon"><EnvelopeIcon /></span>
            </div>
          )}
          
          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
            {isRegistering ? <UserPlusIcon /> : <SignInIcon />}
            {isRegistering ? 'Register' : 'Login'}
          </button>
        </form>
      </div>
      
      {token && (
        <div className="card">
          <div className="card-header">
            <h2>API Testing</h2>
          </div>
          <p>You are now logged in. You can test the protected API endpoint.</p>
          <button className="btn btn-primary" onClick={handleApiTest}>
            <ApiIcon />
            Test Profile API
          </button>
        </div>
      )}
      
      {(error || response) && (
        <div className="card">
          <div className="card-header">
            <h2>Response</h2>
          </div>
          
          {error && (
            <div className="alert alert-danger">
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', maxHeight: '200px', overflow: 'auto' }}>{error}</pre>
            </div>
          )}
          
          {response && (
            <div className="alert alert-success">
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', maxHeight: '200px', overflow: 'auto' }}>{response}</pre>
            </div>
          )}
        </div>
      )}
      
      {status && (
        <div className="card">
          <div className="card-header">
            <h2>Status</h2>
          </div>
          
          <div className="alert alert-info">
            {status}
          </div>
        </div>
      )}
    </div>
  );
};

export default ApiTest; 