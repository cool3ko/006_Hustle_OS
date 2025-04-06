import React, { useState, useEffect } from 'react';
import { getApiUrl, USE_MOCK_API } from '../config';
import mockApi from '../mockApi';
import './Calendar.css';
import ScheduleTask from './ScheduleTask';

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

// Calendar component
const Calendar = ({ token }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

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
        schedulesData = await mockApi.getSchedules();
      } else {
        // Use real API
        const response = await fetch(getApiUrl('/tasks/schedules/'), {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error(`Failed to fetch schedules: ${response.status}`);
        }
        
        schedulesData = await response.json();
      }
      
      setSchedules(schedulesData);
    } catch (err) {
      console.error('Error fetching schedules:', err);
      setError('Failed to load schedules. Please try again later.');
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

  // Calendar navigation functions
  const goToPreviousMonth = () => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };

  const goToNextMonth = () => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Calendar utility functions
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
  
  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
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
    // Find the related task
    const relatedTask = tasks.find(task => task.id === event.task);
    setSelectedEvent({...event, taskDetails: relatedTask});
  };

  // Open schedule modal for a specific day
  const openScheduleModal = (day) => {
    setSelectedDay(day);
    setShowScheduleModal(true);
  };

  // Close modals
  const closeModals = () => {
    setSelectedEvent(null);
    setShowScheduleModal(false);
  };

  // Handle schedule success
  const handleScheduleSuccess = () => {
    closeModals();
    fetchSchedules();
  };

  // Calendar render functions
  const renderCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDayOfMonth = getFirstDayOfMonth(year, month);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Render day headers
    const dayHeaders = dayNames.map((day, index) => (
      <div className="calendar-day-header" key={`header-${index}`}>
        {day}
      </div>
    ));
    
    // Calculate days from previous month to show
    const daysFromPreviousMonth = firstDayOfMonth;
    const previousMonth = month === 0 ? 11 : month - 1;
    const previousMonthYear = month === 0 ? year - 1 : year;
    const daysInPreviousMonth = getDaysInMonth(previousMonthYear, previousMonth);
    
    // Calculate days from next month to show
    const totalDaysToShow = Math.ceil((daysInMonth + firstDayOfMonth) / 7) * 7;
    const daysFromNextMonth = totalDaysToShow - daysInMonth - daysFromPreviousMonth;
    
    const days = [];
    
    // Previous month days
    for (let i = daysInPreviousMonth - daysFromPreviousMonth + 1; i <= daysInPreviousMonth; i++) {
      const dayDate = new Date(previousMonthYear, previousMonth, i);
      days.push({
        day: i,
        month: previousMonth,
        year: previousMonthYear,
        currentMonth: false,
        date: dayDate
      });
    }
    
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const dayDate = new Date(year, month, i);
      days.push({
        day: i,
        month,
        year,
        currentMonth: true,
        today: isToday(dayDate),
        date: dayDate
      });
    }
    
    // Next month days
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextMonthYear = month === 11 ? year + 1 : year;
    
    for (let i = 1; i <= daysFromNextMonth; i++) {
      const dayDate = new Date(nextMonthYear, nextMonth, i);
      days.push({
        day: i,
        month: nextMonth,
        year: nextMonthYear,
        currentMonth: false,
        date: dayDate
      });
    }
    
    // Render calendar cells
    const calendarDays = days.map((dayObj, index) => {
      const dayEvents = getEventsForDay(dayObj.day, dayObj.month, dayObj.year);
      const dayClasses = [
        'calendar-day',
        dayObj.today ? 'today' : '',
        !dayObj.currentMonth ? 'other-month' : ''
      ].filter(Boolean).join(' ');
      
      return (
        <div className={dayClasses} key={`day-${index}`}>
          <div className="day-number">
            {dayObj.day}
            {dayObj.today && <span className="today-marker"> (Today)</span>}
          </div>
          
          {dayEvents.map((event, eventIndex) => {
            // Find the related task to determine priority
            const relatedTask = tasks.find(task => task.id === event.task);
            const priorityClass = relatedTask ? `priority-${relatedTask.priority.toLowerCase()}` : '';
            
            return (
              <div 
                className={`event ${priorityClass}`} 
                key={`event-${eventIndex}`}
                onClick={() => openEventModal(event)}
              >
                {relatedTask ? relatedTask.title : 'Unknown Task'}
              </div>
            );
          })}
          
          <button 
            className="add-event-button"
            onClick={() => openScheduleModal(dayObj.date)}
            aria-label="Add event"
          >
            <PlusIcon />
          </button>
        </div>
      );
    });
    
    return [...dayHeaders, ...calendarDays];
  };

  // Render event details modal
  const renderEventModal = () => {
    if (!selectedEvent) return null;
    
    const { taskDetails } = selectedEvent;
    const startTime = new Date(selectedEvent.start_time);
    const endTime = selectedEvent.end_time ? new Date(selectedEvent.end_time) : null;
    
    const formatTime = (date) => {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };
    
    return (
      <div className="modal-overlay" onClick={closeModals}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h3 className="modal-title">Event Details</h3>
            <button className="modal-close" onClick={closeModals}>
              <CloseIcon />
            </button>
          </div>
          
          <div className="event-details">
            {taskDetails ? (
              <>
                <h4 className="event-title">{taskDetails.title}</h4>
                <p className="event-description">{taskDetails.description}</p>
                
                <div className="event-meta">
                  <div className="event-meta-item">
                    <ClockIcon />
                    {selectedEvent.all_day ? 'All day' : `${formatTime(startTime)} - ${endTime ? formatTime(endTime) : 'N/A'}`}
                  </div>
                  
                  <div className="event-meta-item">
                    Status: <span className={`status-badge status-${taskDetails.status.toLowerCase()}`}>
                      {taskDetails.status}
                    </span>
                  </div>
                  
                  <div className="event-meta-item">
                    Priority: <span className={`priority-badge priority-${taskDetails.priority.toLowerCase()}`}>
                      {taskDetails.priority}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <p>Task details not available</p>
            )}
          </div>
          
          <div className="event-actions">
            <button className="btn btn-secondary" onClick={closeModals}>Close</button>
          </div>
        </div>
      </div>
    );
  };

  // Render schedule task modal
  const renderScheduleModal = () => {
    if (!showScheduleModal || !selectedDay) return null;
    
    return (
      <div className="modal-overlay" onClick={closeModals}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h3 className="modal-title">Schedule Task</h3>
            <button className="modal-close" onClick={closeModals}>
              <CloseIcon />
            </button>
          </div>
          
          <ScheduleTask 
            token={token} 
            initialDate={selectedDay}
            tasks={tasks}
            onSuccess={handleScheduleSuccess}
            onCancel={closeModals}
          />
        </div>
      </div>
    );
  };

  if (loading && !schedules.length) {
    return <div className="calendar-loading">Loading calendar...</div>;
  }

  if (error) {
    return <div className="calendar-error">{error}</div>;
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <h2 className="calendar-title">
          <CalendarIcon />
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
        
        <div className="calendar-navigation">
          <button className="nav-button" onClick={goToPreviousMonth}>
            <ChevronLeftIcon />
            Previous
          </button>
          <button className="nav-button" onClick={goToToday}>Today</button>
          <button className="nav-button" onClick={goToNextMonth}>
            Next
            <ChevronRightIcon />
          </button>
        </div>
      </div>
      
      <div className="calendar-grid">
        {renderCalendarDays()}
      </div>
      
      {renderEventModal()}
      {renderScheduleModal()}
    </div>
  );
};

export default Calendar; 