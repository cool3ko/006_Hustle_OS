import './App.css';
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskManager from './components/TaskManager';
import Calendar from './components/Calendar';
import HabitTracker from './components/HabitTracker';
import FinancialDashboard from './components/FinancialDashboard';
import Auth from './components/Auth';
import { getApiUrl } from './config';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (token) {
      fetchUser();
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchUser = async () => {
    try {
      const res = await fetch(getApiUrl('/accounts/profile/'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser({ name: data.username, initials: data.username.slice(0, 2).toUpperCase() });
      } else {
        handleLogout();
      }
    } catch {
      handleLogout();
    }
  };

  const handleLogin = (accessToken) => {
    setToken(accessToken);
    localStorage.setItem('token', accessToken);
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
  };

  if (!token) {
    return <Auth onLogin={handleLogin} />;
  }

  const currentUser = user || { name: 'User', initials: 'U' };

  return (
    <div style={{ minHeight: '100vh', width: '100vw', background: 'var(--background-color, #0f172a)' }}>
      <div className="topbar">
        <button className="sidebar-toggle" onClick={() => setSidebarOpen(open => !open)}>
          {sidebarOpen ? <span>&#10005;</span> : <span>&#9776;</span>}
        </button>
        <div className="topbar-title">Hustle OS</div>
        <input
          className="topbar-search"
          type="text"
          placeholder="Search..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="App" style={{ display: 'flex', minHeight: 'calc(100vh - 56px)' }}>
        {sidebarOpen && (
          <Sidebar
            user={currentUser}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onLogout={handleLogout}
          />
        )}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
          {activeTab === 'dashboard' && (
            <Dashboard user={currentUser} token={token} />
          )}
          {activeTab === 'tasks' && (
            <TaskManager token={token} />
          )}
          {activeTab === 'calendar' && (
            <Calendar token={token} />
          )}
          {activeTab === 'habits' && (
            <HabitTracker token={token} />
          )}
          {activeTab === 'finance' && (
            <FinancialDashboard token={token} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
