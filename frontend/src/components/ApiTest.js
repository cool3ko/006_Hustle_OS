import React, { useState } from 'react';
import './ApiTest.css';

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
        setError('');
        setResponse('Login successful! Token received.');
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
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      padding: '32px',
      backgroundColor: '#171717',
      minHeight: '100vh'
    }}>
      <form className="form" onSubmit={isRegistering ? register : login}>
        <p id="heading">{isRegistering ? 'Register' : 'Login'}</p>
        
        <div className="field">
          <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M13.106 7.222c0-2.967-2.249-5.032-5.482-5.032-3.35 0-5.646 2.318-5.646 5.702 0 3.493 2.235 5.708 5.762 5.708.862 0 1.689-.123 2.304-.335v-.862c-.43.199-1.354.328-2.29.328-2.926 0-4.813-1.88-4.813-4.798 0-2.844 1.921-4.881 4.594-4.881 2.735 0 4.608 1.688 4.608 4.156 0 1.682-.554 2.769-1.416 2.769-.492 0-.772-.28-.772-.76V5.206H8.923v.834h-.11c-.266-.595-.881-.964-1.6-.964-1.4 0-2.378 1.162-2.378 2.823 0 1.737.957 2.906 2.379 2.906.8 0 1.415-.39 1.709-1.087h.11c.081.67.703 1.148 1.503 1.148 1.572 0 2.57-1.415 2.57-3.643zm-7.177.704c0-1.197.54-1.907 1.456-1.907.93 0 1.524.738 1.524 1.907S8.308 9.84 7.371 9.84c-.895 0-1.442-.725-1.442-1.914z"></path>
          </svg>
          <input
            className="input-field"
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        
        <div className="field">
          <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"></path>
          </svg>
          <input
            className="input-field"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {isRegistering && (
          <div className="field">
            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path d="M.05 3.555A2 2 0 0 1 2 2h12a2 2 0 0 1 1.95 1.555L8 8.414.05 3.555ZM0 4.697v7.104l5.803-3.558L0 4.697ZM6.761 8.83l-6.57 4.027A2 2 0 0 0 2 14h12a2 2 0 0 0 1.808-1.144l-6.57-4.027L8 9.586l-1.239-.757Zm3.436-.586L16 11.801V4.697l-5.803 3.546Z"/>
            </svg>
            <input
              className="input-field"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        )}

        <div className="btn">
          <button type="submit" className="button1">
            {isRegistering ? 'Create Account' : 'Login'}
          </button>
          <button type="button" className="button2" onClick={() => setIsRegistering(!isRegistering)}>
            {isRegistering ? 'Switch to Login' : 'Switch to Register'}
          </button>
        </div>
      </form>

      {token && (
        <form className="form" style={{ marginTop: '20px' }}>
          <p id="heading">Test Profile API</p>
          <div className="btn">
            <button type="button" className="button1" onClick={testApi}>
              Test Profile API
            </button>
          </div>
        </form>
      )}

      {(error || response) && (
        <div className="form" style={{ marginTop: '20px' }}>
          <p id="heading">Response</p>
          {error && (
            <div style={{ 
              color: '#ff4444',
              padding: '10px',
              marginBottom: '10px',
              backgroundColor: '#ffeded',
              borderRadius: '5px'
            }}>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{error}</pre>
            </div>
          )}
          {response && (
            <div style={{ 
              color: '#44ff44',
              padding: '10px',
              backgroundColor: '#f7fff5',
              borderRadius: '5px'
            }}>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{response}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ApiTest; 