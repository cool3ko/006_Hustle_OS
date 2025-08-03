import React from 'react';
import './Sidebar.css';

const Sidebar = ({ user, activeTab, setActiveTab, projects }) => (
  <aside className="sidebar">
    <div className="sidebar-user">
      <div className="sidebar-avatar">{user.initials}</div>
      <div>
        <div className="sidebar-username">{user.name}</div>
        <div className="sidebar-status">Online</div>
      </div>
    </div>
    <nav className="sidebar-nav">
      <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>Dashboard</button>
      <button className={activeTab === 'tasks' ? 'active' : ''} onClick={() => setActiveTab('tasks')}>Tasks</button>
      <button className={activeTab === 'calendar' ? 'active' : ''} onClick={() => setActiveTab('calendar')}>Calendar</button>
      <button className={activeTab === 'docs' ? 'active' : ''} onClick={() => setActiveTab('docs')}>Docs</button>
    </nav>
    <div className="sidebar-projects">
      <div className="sidebar-projects-title">MY PROJECTS</div>
      <ul>
        {projects.map((p, i) => (
          <li key={i}><span className="project-dot" style={{background:p.color}}></span>{p.name}</li>
        ))}
      </ul>
    </div>
  </aside>
);

export default Sidebar; 