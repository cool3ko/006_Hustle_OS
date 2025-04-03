import React, { useState } from 'react';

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

  const cardStyle = {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    padding: '24px',
    marginBottom: '20px',
    maxWidth: '800px',
    margin: '0 auto'
  };

  const buttonStyle = {
    padding: '10px 16px',
    borderRadius: '4px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'background-color 0.2s',
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#4361ee',
    color: 'white',
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#e6e8eb',
    color: '#333',
  };

  const successButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#2ecc71',
    color: 'white',
  };

  const inputStyle = {
    padding: '10px 12px',
    borderRadius: '4px',
    border: '1px solid #ddd',
    marginRight: '10px',
    marginBottom: '10px',
    fontSize: '14px',
    width: '220px',
  };

  const inputGroupStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
  };

  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  };

  return (
    <div style={{ padding: '32px', maxWidth: '900px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#333', textAlign: 'center', marginBottom: '32px' }}>API Testing Dashboard</h1>
      
      <div style={cardStyle}>
        <h2 style={{ marginTop: 0, color: '#444' }}>{isRegistering ? 'Register New Account' : 'Login to Your Account'}</h2>
        
        <div style={{ marginBottom: '20px' }}>
          <button 
            onClick={() => setIsRegistering(!isRegistering)}
            style={secondaryButtonStyle}
          >
            {isRegistering ? 'Switch to Login' : 'Switch to Register'}
          </button>
        </div>

        <form onSubmit={isRegistering ? register : login} style={formStyle}>
          <div style={inputGroupStyle}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              required
            />
            {isRegistering && (
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                required
              />
            )}
          </div>
          <button 
            type="submit"
            style={isRegistering ? successButtonStyle : primaryButtonStyle}
          >
            {isRegistering ? 'Create Account' : 'Login'}
          </button>
        </form>
      </div>

      <div style={cardStyle}>
        <h2 style={{ marginTop: 0, color: '#444' }}>Test API Endpoints</h2>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          {token ? 'You are logged in. Test the profile endpoint below.' : 'Please log in first to test authenticated endpoints.'}
        </p>
        
        <button 
          onClick={testApi}
          style={{
            ...primaryButtonStyle,
            opacity: token ? 1 : 0.5,
            cursor: token ? 'pointer' : 'not-allowed'
          }}
          disabled={!token}
        >
          Test Profile API
        </button>
      </div>
      
      {(error || response) && (
        <div style={cardStyle}>
          <h2 style={{ marginTop: 0, color: '#444' }}>Response</h2>
          
          {error && (
            <div style={{ 
              backgroundColor: '#ffeded', 
              borderLeft: '4px solid #e74c3c',
              padding: '16px',
              marginBottom: '16px',
              borderRadius: '4px'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: '#c0392b' }}>Error</h3>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{error}</pre>
            </div>
          )}
          
          {response && (
            <div style={{ 
              backgroundColor: '#f7fff5', 
              borderLeft: '4px solid #27ae60',
              padding: '16px',
              borderRadius: '4px'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: '#27ae60' }}>Success</h3>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{response}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ApiTest; 