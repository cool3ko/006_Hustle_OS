import React, { useState, useEffect } from 'react';
import { getApiUrl, USE_MOCK_API } from '../config';
import mockApi from '../mockApi';
import ScheduleTask from './ScheduleTask';
import './Calendar.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const priorityLabel = (p) => p === 4 ? 'Urgent' : p === 3 ? 'High' : p === 2 ? 'Medium' : 'Low';
const priorityColor = (p) => p === 4 ? '#EF4444' : p === 3 ? '#F59E0B' : p === 2 ? '#7C3AED' : '#10B981';

const Calendar = ({ token }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();

  useEffect(() => {
    fetchData();
  }, [token, month, year]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchData = async () => {
    try {
      if (USE_MOCK_API) {
        const [s, t] = await Promise.all([mockApi.getSchedules(currentDate), mockApi.getTasks()]);
        setSchedules(s || []);
        setTasks(t || []);
      } else {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth() + 1;
        const headers = { 'Authorization': `Bearer ${token}` };

        const [sRes, tRes] = await Promise.all([
          fetch(getApiUrl(`/tasks/schedules/?year=${year}&month=${month}`), { headers }),
          fetch(getApiUrl('/tasks/tasks/'), { headers })
        ]);

        if (sRes.ok) setSchedules(await sRes.json());
        if (tRes.ok) setTasks(await tRes.json());
      }
    } catch (e) {
      console.error('Calendar fetch error:', e);
    }
  };

  const prevMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const getItemsForDay = (day) => {
    const target = new Date(year, month, day);
    const targetStr = target.toDateString();

    const events = schedules.filter(s => {
      const d = new Date(s.start_time);
      return d.getDate() === day && d.getMonth() === month && d.getFullYear() === year;
    });

    const dueTasks = tasks.filter(t => {
      if (!t.due_date || t.status === 'completed') return false;
      return new Date(t.due_date).toDateString() === targetStr;
    });

    return { events, dueTasks };
  };

  // Upcoming tasks (next 14 days, not completed)
  const upcomingTasks = tasks
    .filter(t => t.due_date && t.status !== 'completed')
    .map(t => ({ ...t, _due: new Date(t.due_date) }))
    .filter(t => t._due >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    .sort((a, b) => a._due - b._due)
    .slice(0, 8);

  const handleDayClick = (day) => {
    setSelectedDay(new Date(year, month, day));
    setShowAddModal(true);
  };

  const handleScheduleSuccess = () => {
    setShowAddModal(false);
    setSelectedDay(null);
    fetchData();
  };

  return (
    <div className="cal-page">
      {/* Page header */}
      <div className="cal-page-header">
        <div>
          <h1 className="cal-page-title">Calendar</h1>
          <p className="cal-page-sub">View and schedule your tasks</p>
        </div>
        <div className="cal-nav">
          <button className="cal-nav-btn" onClick={prevMonth}>‹</button>
          <span className="cal-month-label">{MONTHS[month]} {year}</span>
          <button className="cal-nav-btn" onClick={nextMonth}>›</button>
          <button className="cal-today-btn" onClick={goToToday}>Today</button>
        </div>
        <button className="cal-add-btn" onClick={() => { setSelectedDay(new Date()); setShowAddModal(true); }}>
          + Add Event
        </button>
      </div>

      <div className="cal-body">
        {/* Main calendar grid */}
        <div className="cal-main">
          <div className="cal-grid-wrapper">
            {/* Weekday headers */}
            <div className="cal-weekdays">
              {WEEKDAYS.map(d => <div key={d} className="cal-weekday">{d}</div>)}
            </div>

            {/* Day cells */}
            <div className="cal-grid">
              {/* Empty cells before month starts */}
              {Array.from({ length: firstDow }).map((_, i) => (
                <div key={`e-${i}`} className="cal-day cal-day--empty" />
              ))}

              {/* Day cells */}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                const { events, dueTasks } = getItemsForDay(day);
                const isToday = new Date(year, month, day).toDateString() === today.toDateString();
                const allItems = [
                  ...events.map(e => ({ type: 'event', id: `ev-${e.id}`, label: e.title, color: '#7C3AED', data: e })),
                  ...dueTasks.map(t => ({ type: 'task', id: `t-${t.id}`, label: t.title, color: priorityColor(t.priority), data: t }))
                ];

                return (
                  <div
                    key={day}
                    className={`cal-day${isToday ? ' cal-day--today' : ''}${allItems.length > 0 ? ' cal-day--has-items' : ''}`}
                    onClick={() => handleDayClick(day)}
                  >
                    <div className={`cal-day-num${isToday ? ' cal-day-num--today' : ''}`}>{day}</div>
                    <div className="cal-day-items">
                      {allItems.slice(0, 3).map(item => (
                        <div
                          key={item.id}
                          className="cal-item-pill"
                          style={{ background: item.color + '18', color: item.color, borderLeft: `2px solid ${item.color}` }}
                          onClick={e => { e.stopPropagation(); setSelectedEvent(item.data); }}
                          title={item.label}
                        >
                          {item.label}
                        </div>
                      ))}
                      {allItems.length > 3 && (
                        <div className="cal-more">+{allItems.length - 3} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="cal-sidebar">
          <div className="cal-sidebar-card">
            <h3 className="cal-sidebar-title">Upcoming Tasks</h3>
            {upcomingTasks.length === 0 ? (
              <p className="cal-sidebar-empty">No upcoming tasks with due dates.</p>
            ) : (
              <div className="cal-upcoming-list">
                {upcomingTasks.map(t => {
                  const dueDate = t._due;
                  const isOverdue = dueDate < today;
                  const dayDiff = Math.ceil((dueDate - today) / 86400000);
                  const dueLabel = dayDiff === 0 ? 'Today' : dayDiff === 1 ? 'Tomorrow' : dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

                  return (
                    <div key={t.id} className="cal-upcoming-item">
                      <div className="cal-upcoming-dot" style={{ background: priorityColor(t.priority) }} />
                      <div className="cal-upcoming-info">
                        <div className="cal-upcoming-title">{t.title}</div>
                        <div className={`cal-upcoming-due${isOverdue ? ' cal-upcoming-due--overdue' : ''}`}>{dueLabel}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="cal-sidebar-card cal-legend-card">
            <h3 className="cal-sidebar-title">Priority</h3>
            {[['Urgent', '#EF4444'], ['High', '#F59E0B'], ['Medium', '#7C3AED'], ['Low', '#10B981']].map(([label, color]) => (
              <div key={label} className="cal-legend-row">
                <div className="cal-legend-dot" style={{ background: color }} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="cal-modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="cal-modal" onClick={e => e.stopPropagation()}>
            <div className="cal-modal-header">
              <h2>Schedule Task</h2>
              <button className="cal-modal-close" onClick={() => setShowAddModal(false)}>×</button>
            </div>
            <div className="cal-modal-body">
              <ScheduleTask
                token={token}
                initialDate={selectedDay}
                tasks={tasks.filter(t => t.status !== 'completed')}
                onSuccess={handleScheduleSuccess}
                onCancel={() => setShowAddModal(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Event detail modal */}
      {selectedEvent && (
        <div className="cal-modal-backdrop" onClick={() => setSelectedEvent(null)}>
          <div className="cal-modal cal-modal--sm" onClick={e => e.stopPropagation()}>
            <div className="cal-modal-header">
              <h2>{selectedEvent.title || 'Event'}</h2>
              <button className="cal-modal-close" onClick={() => setSelectedEvent(null)}>×</button>
            </div>
            <div className="cal-modal-body">
              {selectedEvent.due_date && (
                <div className="cal-event-detail">
                  <span className="cal-event-label">Due</span>
                  <span>{new Date(selectedEvent.due_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                </div>
              )}
              {selectedEvent.start_time && (
                <div className="cal-event-detail">
                  <span className="cal-event-label">Time</span>
                  <span>{new Date(selectedEvent.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              )}
              {selectedEvent.priority != null && (
                <div className="cal-event-detail">
                  <span className="cal-event-label">Priority</span>
                  <span style={{ color: priorityColor(selectedEvent.priority), fontWeight: 600 }}>
                    {priorityLabel(selectedEvent.priority)}
                  </span>
                </div>
              )}
              {selectedEvent.status && (
                <div className="cal-event-detail">
                  <span className="cal-event-label">Status</span>
                  <span style={{ textTransform: 'capitalize' }}>{selectedEvent.status.replace('_', ' ')}</span>
                </div>
              )}
              {selectedEvent.description && (
                <div className="cal-event-detail">
                  <span className="cal-event-label">Notes</span>
                  <span>{selectedEvent.description}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
