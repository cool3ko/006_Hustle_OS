import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../config';
import './Dashboard.css';

const Dashboard = ({ user, token }) => {
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [habitStats, setHabitStats] = useState(null);
  const [finSummary, setFinSummary] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!token) return;
    fetchDashboardData();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, tasksRes, habitRes, finRes, profileRes] = await Promise.all([
        fetch(getApiUrl('/tasks/tasks/statistics/'), { headers }),
        fetch(getApiUrl('/tasks/tasks/?ordering=-created_at'), { headers }),
        fetch(getApiUrl('/habits/habits/stats/'), { headers }),
        fetch(getApiUrl('/finance/transactions/summary/'), { headers }),
        fetch(getApiUrl('/accounts/profile/'), { headers }),
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (tasksRes.ok) {
        const data = await tasksRes.json();
        setRecentTasks(data.slice(0, 5));
      }
      if (habitRes.ok) setHabitStats(await habitRes.json());
      if (finRes.ok) setFinSummary(await finRes.json());
      if (profileRes.ok) setProfile(await profileRes.json());
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const levelProgress = profile?.profile ? (profile.profile.xp % 100) : 0;

  if (loading) {
    return <div className="dashboard-loading">Loading your dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>{getGreeting()}, {user.name.split(' ')[0]}!</h2>
          <p>Here's your hustle summary for today.</p>
        </div>
        <div className="dashboard-actions">
          <button className="btn btn-primary" onClick={fetchDashboardData}>Refresh</button>
        </div>
      </div>

      {profile?.profile && (
        <div className="hustle-score-card">
          <div className="hustle-score-left">
            <div className="hustle-score-avatar" style={{ background: profile.profile.avatar_color || '#4a6cf7' }}>
              {user.initials}
            </div>
            <div>
              <div className="hustle-score-name">{profile.username}</div>
              <div className="hustle-score-level">Level {profile.profile.level} Hustler</div>
            </div>
          </div>
          <div className="hustle-score-right">
            <div className="hustle-score-stat">
              <div className="hustle-score-val">{profile.profile.xp}</div>
              <div className="hustle-score-lbl">XP</div>
            </div>
            <div className="hustle-score-stat">
              <div className="hustle-score-val">{profile.profile.hustle_score}</div>
              <div className="hustle-score-lbl">Hustle Score</div>
            </div>
            <div className="hustle-score-stat">
              <div className="hustle-score-val">{profile.profile.streak_days}</div>
              <div className="hustle-score-lbl">Streak</div>
            </div>
          </div>
          <div className="hustle-xp-bar-wrap">
            <div className="hustle-xp-bar">
              <div className="hustle-xp-fill" style={{ width: `${levelProgress}%` }} />
            </div>
            <span>{levelProgress}/100 XP to next level</span>
          </div>
        </div>
      )}

      <div className="dashboard-stats-row">
        {stats && (
          <>
            <div className="stat-card">
              <div className="stat-val">{stats.total_tasks}</div>
              <div className="stat-lbl">Total Tasks</div>
            </div>
            <div className="stat-card completed-card">
              <div className="stat-val">{stats.completed_tasks}</div>
              <div className="stat-lbl">Completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-val">{stats.completion_rate}%</div>
              <div className="stat-lbl">Completion Rate</div>
            </div>
            <div className="stat-card warning-card">
              <div className="stat-val">{stats.due_today}</div>
              <div className="stat-lbl">Due Today</div>
            </div>
            {stats.overdue > 0 && (
              <div className="stat-card danger-card">
                <div className="stat-val">{stats.overdue}</div>
                <div className="stat-lbl">Overdue</div>
              </div>
            )}
          </>
        )}
        {habitStats && (
          <div className="stat-card habit-card">
            <div className="stat-val">{habitStats.completed_today}/{habitStats.total_habits}</div>
            <div className="stat-lbl">Habits Done Today</div>
          </div>
        )}
        {finSummary && (
          <div className="stat-card finance-card">
            <div className="stat-val">${Number(finSummary.net_balance).toFixed(0)}</div>
            <div className="stat-lbl">Net Balance</div>
          </div>
        )}
      </div>

      <div className="dashboard-main">
        <div className="tasks-section">
          <h4>Recent Tasks</h4>
          {recentTasks.length === 0 ? (
            <div className="empty-tasks">No tasks yet. Head to Tasks to create one!</div>
          ) : (
            recentTasks.map(task => (
              <div key={task.id} className={`task-card ${task.status}`}>
                <div className="task-title">{task.title}</div>
                <div className="task-meta">
                  <span className={`task-status-badge ${task.status}`}>{task.status}</span>
                  {task.due_date && (
                    <span className="task-due">Due: {new Date(task.due_date).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="dashboard-side">
          {habitStats && (
            <div className="widget-card">
              <h4>Today's Habits</h4>
              <div className="widget-progress-wrap">
                <div className="widget-progress-bar">
                  <div
                    className="widget-progress-fill"
                    style={{ width: `${habitStats.total_habits > 0 ? (habitStats.completed_today / habitStats.total_habits) * 100 : 0}%` }}
                  />
                </div>
                <span>{habitStats.completed_today} / {habitStats.total_habits} done</span>
              </div>
            </div>
          )}

          {finSummary && (
            <div className="widget-card">
              <h4>This Month</h4>
              <div className="fin-mini">
                <div className="fin-mini-row">
                  <span>Income</span>
                  <span className="fin-income">${Number(finSummary.month_income).toFixed(2)}</span>
                </div>
                <div className="fin-mini-row">
                  <span>Expenses</span>
                  <span className="fin-expense">${Number(finSummary.month_expense).toFixed(2)}</span>
                </div>
                <div className="fin-mini-row total">
                  <span>Net</span>
                  <span className={finSummary.month_net >= 0 ? 'fin-income' : 'fin-expense'}>
                    ${Number(finSummary.month_net).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
