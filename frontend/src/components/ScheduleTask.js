import React, { useState, useEffect } from 'react';
import { getApiUrl, USE_MOCK_API } from '../config';
import mockApi from '../mockApi';
import './ScheduleTask.css';

// Icon components
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/>
  </svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"/>
    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"/>
  </svg>
);

const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
    <path d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05z"/>
  </svg>
);

const TaskIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M14.5 3a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h13zm-13-1A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2h-13z"/>
    <path d="M7 5.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 1 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0zM7 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 0 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0z"/>
  </svg>
);

const SaveIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M2 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H9.5a1 1 0 0 0-1 1v7.293l2.646-2.647a.5.5 0 0 1 .708.708l-3.5 3.5a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L7.5 9.293V2a2 2 0 0 1 2-2H14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h2.5a.5.5 0 0 1 0 1H2z"/>
  </svg>
);

const CancelIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
  </svg>
);

const SpinnerIcon = () => (
  <div className="spinner spinner-sm"></div>
);

const ScheduleTask = ({ token, initialDate, tasks, onSuccess, onCancel }) => {
  const [selectedTask, setSelectedTask] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Format a date for input
  const formatDateForInput = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };
  
  // Initialize dates from props
  useEffect(() => {
    if (initialDate) {
      const now = new Date(initialDate);
      // Set default start time to the next hour
      now.setHours(now.getHours() + 1);
      now.setMinutes(0);
      setStartTime(formatDateForInput(now));
      
      // Set default end time to one hour after start time
      const endDateTime = new Date(now);
      endDateTime.setHours(endDateTime.getHours() + 1);
      setEndTime(formatDateForInput(endDateTime));
    }
  }, [initialDate]);
  
  // Create the schedule object
  const schedule = {
    task: selectedTask,
    start_time: startTime,
    end_time: allDay ? '' : endTime,
    all_day: allDay
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Handle all_day special case
      let scheduleData = { ...schedule };
      if (scheduleData.all_day) {
        // Set times to start and end of day
        const startDate = new Date(scheduleData.start_time);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(scheduleData.start_time);
        endDate.setHours(23, 59, 59, 999);
        
        scheduleData.start_time = startDate.toISOString();
        scheduleData.end_time = endDate.toISOString();
      }
      
      if (USE_MOCK_API) {
        // Use mock API
        await mockApi.createSchedule(scheduleData);
        setMessage('Task scheduled successfully!');
        onSuccess && onSuccess();
      } else {
        // Use real API
        const response = await fetch(getApiUrl('/tasks/schedules/'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(scheduleData)
        });
        
        if (response.ok) {
          setMessage('Task scheduled successfully!');
          onSuccess && onSuccess();
        } else {
          let errorMessage = '';
          try {
            const errorData = await response.json();
            errorMessage = JSON.stringify(errorData);
          } catch (e) {
            // If response is not JSON
            errorMessage = `Server returned: ${response.status} ${response.statusText}`;
          }
          setMessage(`Error: ${errorMessage}`);
        }
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="schedule-task-form">
      {message && (
        <div className={message.includes('Error') ? 'alert alert-error' : 'alert alert-success'}>
          {message.includes('Error') ? null : <CheckCircleIcon />}
          {message}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">
            <TaskIcon />
            Select Task
          </label>
          <select 
            className="form-control"
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
            required
          >
            <option value="">-- Select a task --</option>
            {tasks.map(task => (
              <option key={task.id} value={task.id}>
                {task.title} ({task.status})
              </option>
            ))}
          </select>
        </div>
        
        <div className="form-group">
          <label className="form-label">
            <CalendarIcon />
            Start Time
          </label>
          <input 
            type="datetime-local"
            className="form-control"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
        </div>
        
        <div className="form-check">
          <input 
            type="checkbox"
            id="allDayCheck"
            checked={allDay}
            onChange={(e) => setAllDay(e.target.checked)}
            className="form-check-input"
          />
          <label htmlFor="allDayCheck" className="form-check-label">
            All day event
          </label>
        </div>
        
        {!allDay && (
          <div className="form-group">
            <label className="form-label">
              <ClockIcon />
              End Time
            </label>
            <input 
              type="datetime-local"
              className="form-control"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required={!allDay}
            />
          </div>
        )}
        
        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={onCancel}
            disabled={loading}
          >
            <CancelIcon />
            Cancel
          </button>
          
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading || !selectedTask || !startTime || (!allDay && !endTime)}
          >
            {loading ? <SpinnerIcon /> : <SaveIcon />}
            {loading ? 'Scheduling...' : 'Schedule Task'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ScheduleTask; 