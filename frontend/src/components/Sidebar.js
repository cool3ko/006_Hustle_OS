import React from 'react';
import './Sidebar.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: '⚡' },
  { id: 'tasks', label: 'Tasks', icon: '✅' },
  { id: 'calendar', label: 'Calendar', icon: '📅' },
  { id: 'habits', label: 'Habits', icon: '💪' },
  { id: 'finance', label: 'Finance', icon: '💰' },
];

const Sidebar = ({ user, activeTab, setActiveTab, onLogout }) => (
  <aside className="sidebar">
    <div className="sidebar-brand">
      <div className="sidebar-brand-icon">H</div>
      <span className="sidebar-brand-name">Hustle OS</span>
    </div>

    <div className="sidebar-user">
      <div className="sidebar-avatar">{user.initials}</div>
      <div>
        <div className="sidebar-username">{user.name}</div>
        <div className="sidebar-status">Online</div>
      </div>
    </div>

    <nav className="sidebar-nav">
      {NAV_ITEMS.map(item => (
        <button
          key={item.id}
          className={activeTab === item.id ? 'active' : ''}
          onClick={() => setActiveTab(item.id)}
        >
          <span className="nav-icon">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </nav>

    <div className="sidebar-footer">
      <button className="sidebar-logout" onClick={onLogout}>
        <span>↪</span> Logout
      </button>
    </div>
  </aside>
);

export default Sidebar;
