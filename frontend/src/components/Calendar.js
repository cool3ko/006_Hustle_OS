import React, { useState, useEffect } from 'react';
import mockApi from '../mockApi';
import { getApiUrl, USE_MOCK_API } from '../config';
import './Calendar.css';
import ScheduleTask from './ScheduleTask';
import SmartScheduler from './SmartScheduler';
import NaturalLanguageScheduler from './NaturalLanguageScheduler';

// Icon components
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/>
  </svg>
);

const ChevronLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path fillRule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/>
  </svg>
);

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path fillRule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"/>
  </svg>
);

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
  </svg>
);

const MagicIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M9.5 2.672a.5.5 0 1 0 1 0V.843a.5.5 0 0 0-1 0v1.829Zm4.5.035A.5.5 0 0 0 13.293 2L12 3.293a.5.5 0 1 0 .707.707L14 2.707a.5.5 0 0 0 0-.707Zm-9.61 7.433-3.5-3.5a.5.5 0 0 0-.707 0l-2 2a.5.5 0 0 0 0 .707l3.5 3.5a.5.5 0 0 0 .707 0l2-2a.5.5 0 0 0 0-.707Z"/>
    <path d="M14.828 14.828a3.5 3.5 0 0 1-3.965.771l-4.828-3-3 3a.5.5 0 0 1-.707 0l-.354-.354a.5.5 0 0 1 0-.707l3-3-3-4.828a3.5 3.5 0 0 1 .771-3.965 3.5 3.5 0 0 1 3.957-.717l4.829 2.999 2.999-2.999a.5.5 0 0 1 .707 0l.354.354a.5.5 0 0 1 0 .707l-2.999 2.999 2.999 4.829a3.5 3.5 0 0 1-.717 3.957Z"/>
  </svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"/>
    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"/>
  </svg>
);

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
  </svg>
);

// Helper function to format date for display
const formatDate = (date) => {
  const options = { year: 'numeric', month: 'long' };
  return new Intl.DateTimeFormat('en-US', options).format(date);
};

const Calendar = ({ token }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showSmartSchedulerModal, setShowSmartSchedulerModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);

  useEffect(() => {
    fetchSchedules();
    fetchTasks();
  }, [token, currentDate]);

  const fetchSchedules = async () => {
    setLoading(true);
    setError(null);
    try {
      let schedulesData;
      
      if (USE_MOCK_API) {
        // Use mock API
        schedulesData = await mockApi.getSchedules(currentDate);
      } else {
        // Use real API
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth() + 1;
        const response = await fetch(
          getApiUrl(`/schedules/?year=${year}&month=${month}`),
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch schedules');
        }
        
        schedulesData = await response.json();
      }
      
      setSchedules(schedulesData);
    } catch (err) {
      console.error('Error fetching schedules:', err);
      setError('Could not load schedules. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      let tasksData;
      
      if (USE_MOCK_API) {
        // Use mock API
        tasksData = await mockApi.getTasks();
      } else {
        // Use real API
        const response = await fetch(getApiUrl('/tasks/tasks/'), {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error(`Failed to fetch tasks: ${response.status}`);
        }
        
        tasksData = await response.json();
      }
      
      setTasks(tasksData);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      // We don't set error here as schedules are the primary data
    }
  };

  // Navigate to previous month
  const prevMonth = () => {
    setCurrentDate(date => {
      const newDate = new Date(date);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };
  
  // Navigate to next month
  const nextMonth = () => {
    setCurrentDate(date => {
      const newDate = new Date(date);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };
  
  // Go to today
  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Find events for a specific day
  const getEventsForDay = (day, month, year) => {
    return schedules.filter(schedule => {
      const scheduleDate = new Date(schedule.start_time);
      return scheduleDate.getDate() === day &&
             scheduleDate.getMonth() === month &&
             scheduleDate.getFullYear() === year;
    });
  };

  // Open event modal
  const openEventModal = (event) => {
    setSelectedEvent(event);
    setShowEventModal(true);
  };

  // Open schedule modal for a specific day
  const openScheduleModal = (day) => {
    setSelectedDay(day);
    setShowScheduleModal(true);
  };
  
  // Open smart scheduler modal
  const openSmartSchedulerModal = () => {
    setShowSmartSchedulerModal(true);
  };

  // Close modals
  const closeModals = () => {
    setSelectedEvent(null);
    setShowScheduleModal(false);
    setShowSmartSchedulerModal(false);
    setShowEventModal(false);
  };

  // Handle schedule success
  const handleScheduleSuccess = () => {
    closeModals();
    fetchSchedules();
  };

  // Function to create calendar grid
  const renderCalendarGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // First day of month
    const firstDayOfMonth = new Date(year, month, 1);
    const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 for Sunday, 1 for Monday, etc.
    
    // Last day of month
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const totalDays = lastDayOfMonth.getDate();
    
    // Create calendar grid
    let days = [];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Add weekday headers
    weekdays.forEach(day => {
      days.push(
        <div key={`header-${day}`} className="calendar-day-header">
          {day}
        </div>
      );
    });
    
    // Add empty cells for days before the first day of month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }
    
    // Add cells for days of the month
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(year, month, day);
      const isToday = new Date().toDateString() === date.toDateString();
      const daySchedules = getEventsForDay(day, month, year);
      
      days.push(
        <div 
          key={`day-${day}`} 
          className={`calendar-day ${isToday ? 'today' : ''}`}
          onClick={() => openScheduleModal(date)}
        >
          <div className="day-number">{day}</div>
          <div className="event-indicator-container">
            {daySchedules.slice(0, 3).map(schedule => (
              <div 
                key={schedule.id} 
                className={`calendar-event ${schedule.task && schedule.task.priority ? `priority-${schedule.task.priority}` : ''} ${schedule.recurrence ? 'recurring' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  openEventModal(schedule);
                }}
              >
                {schedule.recurrence && '↻ '}{schedule.title}
              </div>
            ))}
            {daySchedules.length > 3 && (
              <div className="more-events">+{daySchedules.length - 3} more</div>
            )}
          </div>
        </div>
      );
    }
    
    return <div className="calendar-grid">{days}</div>;
  };
  
  // Render event modal
  const renderEventModal = () => {
    if (!selectedEvent) return null;
    
    const event = selectedEvent;
    
    const formatTime = (date) => {
      const d = new Date(date);
      const hours = d.getHours();
      const minutes = d.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const formattedHours = hours % 12 || 12;
      return `${formattedHours}:${minutes} ${ampm}`;
    };
    
    return (
      <div className="modal-backdrop">
        <div className="modal-content">
          <div className="modal-header">
            <h4>{event.taskDetails?.title || 'Event Details'}</h4>
            <button className="close-button" onClick={closeModals}>
              <CloseIcon />
            </button>
          </div>
          <div className="modal-body">
            <div className="event-detail">
              <CalendarIcon />
              <span>Date: {new Date(event.start_time).toLocaleDateString()}</span>
            </div>
            
            <div className="event-detail">
              <ClockIcon />
              <span>
                Time: {formatTime(event.start_time)} - {formatTime(event.end_time)}
              </span>
            </div>
            
            {event.recurrence && (
              <div className="event-detail">
                <span>Repeats: {event.recurrence.charAt(0).toUpperCase() + event.recurrence.slice(1)}</span>
              </div>
            )}
            
            {event.taskDetails && (
              <>
                <div className="event-detail">
                  <span>Status: {event.taskDetails.status}</span>
                </div>
                
                <div className="event-detail">
                  <span>Priority: {
                    event.taskDetails.priority === 4 ? 'Urgent' :
                    event.taskDetails.priority === 3 ? 'High' :
                    event.taskDetails.priority === 2 ? 'Medium' : 'Low'
                  }</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };
  
  // Render schedule modal
  const renderScheduleModal = () => {
    if (!showScheduleModal) return null;
    
    return (
      <div className="modal-backdrop">
        <div className="modal-content">
          <div className="modal-header">
            <h4>Schedule Task</h4>
            <button className="close-button" onClick={closeModals}>
              <CloseIcon />
            </button>
          </div>
          <div className="modal-body">
            <ScheduleTask 
              token={token}
              initialDate={selectedDay}
              tasks={tasks.filter(t => t.status !== 'completed')}
              onSuccess={handleScheduleSuccess}
              onCancel={closeModals}
            />
          </div>
        </div>
      </div>
    );
  };
  
  // Render smart scheduler modal
  const renderSmartSchedulerModal = () => {
    if (!showSmartSchedulerModal) return null;
    
    return (
      <div className="modal-backdrop">
        <div className="modal-content wide-modal">
          <div className="modal-header">
            <h4>Smart Scheduler</h4>
            <button className="close-button" onClick={closeModals}>
              <CloseIcon />
            </button>
          </div>
          <div className="modal-body">
            <SmartScheduler 
              token={token}
              onSuccess={handleScheduleSuccess}
              onCancel={closeModals}
            />
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="calendar-layout">
      <div className="calendar-sidebar">
        <NaturalLanguageScheduler 
          token={token}
          onScheduleCreated={fetchSchedules}
        />
      </div>
      <div className="calendar-main">
        <div className="calendar-container">
          <div className="calendar-header">
            <h2 className="calendar-title">{formatDate(currentDate)}</h2>
            <div className="calendar-controls">
              <button className="calendar-nav-button" onClick={prevMonth}>
                &lt;
              </button>
              <button className="calendar-today-button calendar-action-button" onClick={goToToday}>
                Today
              </button>
              <button className="calendar-nav-button" onClick={nextMonth}>
                &gt;
              </button>
            </div>
          </div>
          <div className="calendar-content">
            {loading ? (
              <div className="calendar-loading">
                <div className="spinner"></div>
                <p>Loading calendar...</p>
              </div>
            ) : error ? (
              <div className="calendar-error">
                <p>{error}</p>
              </div>
            ) : (
              renderCalendarGrid()
            )}
          </div>
          {/* Modals */}
          {renderEventModal()}
          {renderScheduleModal()}
          {renderSmartSchedulerModal()}
        </div>
      </div>
    </div>
  );
};

export default Calendar; 