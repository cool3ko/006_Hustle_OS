import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../config';
import './HabitTracker.css';

const COLORS = ['#4a6cf7', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
const ICONS = ['✅', '💪', '📚', '🏃', '💧', '🧘', '🎯', '💡', '🌟', '🔥'];

const HabitTracker = ({ token }) => {
  const [habits, setHabits] = useState([]);
  const [stats, setStats] = useState({ total_habits: 0, completed_today: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', frequency: 'daily', color: '#4a6cf7', icon: '✅' });
  const [message, setMessage] = useState('');

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => {
    fetchHabits();
    fetchStats();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchHabits = async () => {
    setLoading(true);
    try {
      const res = await fetch(getApiUrl('/habits/habits/'), { headers });
      const data = await res.json();
      setHabits(data);
    } catch {
      setMessage('Failed to load habits');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(getApiUrl('/habits/habits/stats/'), { headers });
      const data = await res.json();
      setStats(data);
    } catch {}
  };

  const toggleToday = async (habitId) => {
    try {
      const res = await fetch(getApiUrl(`/habits/habits/${habitId}/toggle_today/`), {
        method: 'POST',
        headers,
      });
      if (res.ok) {
        fetchHabits();
        fetchStats();
      }
    } catch {
      setMessage('Failed to update habit');
    }
  };

  const createHabit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(getApiUrl('/habits/habits/'), {
        method: 'POST',
        headers,
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setForm({ name: '', description: '', frequency: 'daily', color: '#4a6cf7', icon: '✅' });
        setShowForm(false);
        fetchHabits();
        fetchStats();
      } else {
        const data = await res.json();
        setMessage(Object.values(data).flat().join(' '));
      }
    } catch {
      setMessage('Failed to create habit');
    }
  };

  const deleteHabit = async (habitId) => {
    if (!window.confirm('Delete this habit?')) return;
    try {
      await fetch(getApiUrl(`/habits/habits/${habitId}/`), { method: 'DELETE', headers });
      fetchHabits();
      fetchStats();
    } catch {
      setMessage('Failed to delete habit');
    }
  };

  const completionRate = stats.total_habits > 0
    ? Math.round((stats.completed_today / stats.total_habits) * 100)
    : 0;

  return (
    <div className="habit-tracker">
      <div className="habit-header">
        <div>
          <h1>Habit Tracker</h1>
          <p>Build consistency, build your hustle.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Habit'}
        </button>
      </div>

      <div className="habit-stats-row">
        <div className="habit-stat-card">
          <div className="habit-stat-value">{stats.total_habits}</div>
          <div className="habit-stat-label">Total Habits</div>
        </div>
        <div className="habit-stat-card">
          <div className="habit-stat-value">{stats.completed_today}</div>
          <div className="habit-stat-label">Done Today</div>
        </div>
        <div className="habit-stat-card">
          <div className="habit-stat-value">{completionRate}%</div>
          <div className="habit-stat-label">Today's Rate</div>
          <div className="habit-stat-bar">
            <div className="habit-stat-fill" style={{ width: `${completionRate}%` }} />
          </div>
        </div>
      </div>

      {showForm && (
        <form className="habit-form" onSubmit={createHabit}>
          <h3>New Habit</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Morning Run"
                required
              />
            </div>
            <div className="form-group">
              <label>Frequency</label>
              <select value={form.frequency} onChange={e => setForm({ ...form, frequency: e.target.value })}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <input
              type="text"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Optional description"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Icon</label>
              <div className="icon-picker">
                {ICONS.map(ic => (
                  <button
                    type="button"
                    key={ic}
                    className={form.icon === ic ? 'selected' : ''}
                    onClick={() => setForm({ ...form, icon: ic })}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Color</label>
              <div className="color-picker">
                {COLORS.map(c => (
                  <button
                    type="button"
                    key={c}
                    className={form.color === c ? 'selected' : ''}
                    style={{ background: c }}
                    onClick={() => setForm({ ...form, color: c })}
                  />
                ))}
              </div>
            </div>
          </div>
          <button type="submit" className="btn-primary">Create Habit</button>
        </form>
      )}

      {message && <div className="habit-message">{message}</div>}

      {loading ? (
        <div className="habit-loading">Loading habits...</div>
      ) : habits.length === 0 ? (
        <div className="habit-empty">
          <div className="habit-empty-icon">🎯</div>
          <h3>No habits yet</h3>
          <p>Create your first habit to start building consistency.</p>
        </div>
      ) : (
        <div className="habit-grid">
          {habits.map(habit => {
            const done = habit.today_entry?.completed;
            return (
              <div key={habit.id} className={`habit-card ${done ? 'done' : ''}`} style={{ borderColor: habit.color }}>
                <div className="habit-card-top">
                  <span className="habit-icon">{habit.icon}</span>
                  <div className="habit-info">
                    <div className="habit-name">{habit.name}</div>
                    {habit.description && <div className="habit-desc">{habit.description}</div>}
                    <span className="habit-freq">{habit.frequency}</span>
                  </div>
                  <button
                    className="habit-delete"
                    onClick={() => deleteHabit(habit.id)}
                    title="Delete habit"
                  >
                    ×
                  </button>
                </div>
                <button
                  className={`habit-toggle ${done ? 'done' : ''}`}
                  style={{ background: done ? habit.color : 'transparent', borderColor: habit.color, color: done ? '#fff' : habit.color }}
                  onClick={() => toggleToday(habit.id)}
                >
                  {done ? '✓ Done today' : 'Mark done'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HabitTracker;
