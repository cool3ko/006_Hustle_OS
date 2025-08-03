import './App.css';
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskManager from './components/TaskManager';
import Calendar from './components/Calendar';

const mockUser = {
  name: 'Alex Johnson',
  initials: 'AJ',
};
const mockProjects = [
  { name: 'Product UI Kit', color: '#4a6cf7' },
  { name: 'Motion Studio', color: '#6a6cf7' },
];
const mockReminders = [
  { title: 'Check Daily Progress', desc: 'Review tasks and updates daily', priority: 'High' },
  { title: 'Provide Feedback Tasks', desc: 'Comments for task improvements', priority: 'Low' },
  { title: "Set Tomorrow's Goals", desc: 'Plan priorities for next day', priority: 'Medium' },
  { title: 'Update Project Deadlines', desc: 'Adjust timelines and schedules', priority: 'Low' },
];
const mockTasks = [
  { title: 'Motion Studio', description: 'Create seamless animations for user experiences.', status: 'Not Started', due_date: '2025-05-12T00:00' },
  { title: 'Motion Studio', description: 'Create seamless animations for user experiences.', status: 'Not Started', due_date: '2025-05-12T00:00' },
  { title: 'Motion Studio', description: 'Create seamless animations for user experiences.', status: 'In Progress', due_date: '2025-05-10T00:00' },
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div style={{ minHeight: '100vh', width: '100vw', background: 'var(--background-color)' }}>
      <div className="topbar">
        <button className="sidebar-toggle" onClick={() => setSidebarOpen((open) => !open)}>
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
      <div className="App" style={{ display: 'flex', minHeight: '100vh' }}>
        {sidebarOpen && (
          <Sidebar user={mockUser} activeTab={activeTab} setActiveTab={setActiveTab} projects={mockProjects} />
        )}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', transition: 'margin 0.3s' }}>
          {activeTab === 'dashboard' && (
            <Dashboard user={mockUser} tasks={mockTasks} reminders={mockReminders} />
          )}
          {activeTab === 'tasks' && (
          <TaskManager token={token} />
        )}
          {activeTab === 'calendar' && (
          <Calendar token={token} />
        )}
          {activeTab === 'docs' && (
            <div style={{ padding: '2rem' }}>Docs section coming soon...</div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
