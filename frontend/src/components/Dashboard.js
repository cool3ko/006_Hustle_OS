import React from 'react';
import './Dashboard.css';

const Dashboard = ({ user, tasks, reminders }) => {
  // Group tasks by status
  const notStarted = tasks.filter(t => t.status === 'Not Started');
  const completed = tasks.filter(t => t.status === 'Completed');
  const inProgress = tasks.filter(t => t.status === 'In Progress');

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Welcome Back</h2>
        <p>Your smart assistant for seamless productivity</p>
        <div className="dashboard-actions">
          <button className="btn btn-primary">Ask AI</button>
          <button className="btn btn-outline">Get Task Update</button>
        </div>
      </div>
      <div className="dashboard-greeting">
        <div className="greeting-left">
          <h3>Hello {user.name.split(' ')[0]}!</h3>
          <p>How can I help you today?</p>
          <div className="greeting-stats">
            <div className="greeting-stat">8 Progress</div>
            <div className="greeting-stat">10 Inquiries</div>
          </div>
        </div>
        <div className="greeting-right">
          <div className="status-card completed">
            <div className="status-dot completed"></div>
            <div>Completed</div>
          </div>
          <div className="status-card not-started">
            <div className="status-dot not-started"></div>
            <div>Not Started</div>
            <div className="status-card-title">Motion Studio</div>
            <div className="status-card-desc">Create seamless animations for user experiences.</div>
          </div>
        </div>
      </div>
      <div className="dashboard-main">
        <div className="tasks-section">
          <h4>All Tasks</h4>
          <div className="tasks-group">
            <div className="tasks-group-title">Not Started <span>{notStarted.length}</span></div>
            {notStarted.map((task, i) => (
              <div className="task-card not-started" key={i}>
                <div className="task-title">{task.title}</div>
                <div className="task-desc">{task.description}</div>
                <div className="task-due">Due: {task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}</div>
              </div>
            ))}
          </div>
          <div className="tasks-group">
            <div className="tasks-group-title">On Progress <span>{inProgress.length}</span></div>
            {inProgress.map((task, i) => (
              <div className="task-card in-progress" key={i}>
                <div className="task-title">{task.title}</div>
                <div className="task-desc">{task.description}</div>
                <div className="task-due">Due: {task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="reminders-section">
          <h4>Daily Reminders</h4>
          <ul className="reminders-list">
            {reminders.map((rem, i) => (
              <li key={i} className={`reminder-item ${rem.priority.toLowerCase()}`}>
                <div className="reminder-title">{rem.title}</div>
                <div className="reminder-desc">{rem.desc}</div>
                <span className="reminder-priority">{rem.priority}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 