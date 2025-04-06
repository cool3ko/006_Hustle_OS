import React, { useState } from 'react';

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

  const register = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/accounts/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password,
          email: email,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setError('');
        setResponse('Registration successful! You can now login.');
        setIsRegistering(false);
      } else {
        setError(JSON.stringify(data, null, 2));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const login = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/accounts/token/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setToken(data.access);
        localStorage.setItem('token', data.access);
        setError('');
        setResponse('Login successful! Token received and stored.');
      } else {
        setError(data.detail || 'Login failed');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const testApi = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/accounts/profile/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setResponse(JSON.stringify(data, null, 2));
      setError('');
    } catch (err) {
      setError(err.message);
      setResponse('');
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
        
        <form onSubmit={isRegistering ? register : login}>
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
          <button className="btn btn-primary" onClick={testApi}>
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
    </div>
  );
};

export default ApiTest; 