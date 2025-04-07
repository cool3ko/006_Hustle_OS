import React, { useState, useEffect } from 'react';
import { getApiUrl, USE_MOCK_API } from '../config';
import mockApi from '../mockApi';
import './ScheduleTask.css'; // Reuse the same CSS

// Icon components
const MagicIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M9.5 2.672a.5.5 0 1 0 1 0V.843a.5.5 0 0 0-1 0v1.829Zm4.5.035A.5.5 0 0 0 13.293 2L12 3.293a.5.5 0 1 0 .707.707L14 2.707a.5.5 0 0 0 0-.707Zm-9.61 7.433-3.5-3.5a.5.5 0 0 0-.707 0l-2 2a.5.5 0 0 0 0 .707l3.5 3.5a.5.5 0 0 0 .707 0l2-2a.5.5 0 0 0 0-.707Z"/>
    <path d="M14.828 14.828a3.5 3.5 0 0 1-3.965.771l-4.828-3-3 3a.5.5 0 0 1-.707 0l-.354-.354a.5.5 0 0 1 0-.707l3-3-3-4.828a3.5 3.5 0 0 1 .771-3.965 3.5 3.5 0 0 1 3.957-.717l4.829 2.999 2.999-2.999a.5.5 0 0 1 .707 0l.354.354a.5.5 0 0 1 0 .707l-2.999 2.999 2.999 4.829a3.5 3.5 0 0 1-.717 3.957Z"/>
  </svg>
);

const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/>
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

const SpinnerIcon = () => (
  <div className="spinner spinner-sm"></div>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"/>
    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"/>
  </svg>
);

const SmartScheduler = ({ token, onSuccess, onCancel }) => {
  const [selectedDate, setSelectedDate] = useState(formatDateForInput(new Date()));
  const [selectedTask, setSelectedTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingTasks, setFetchingTasks] = useState(true);
  const [fetchingSuggestions, setFetchingSuggestions] = useState(false);
  
  // Format the date for input fields
  function formatDateForInput(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  
  // Format time for display
  function formatTime(dateStr) {
    const date = new Date(dateStr);
    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes} ${ampm}`;
  }
  
  // Fetch tasks
  useEffect(() => {
    const fetchTasks = async () => {
      setFetchingTasks(true);
      try {
        if (USE_MOCK_API) {
          // Use mock API
          const data = await mockApi.getTasks();
          setTasks(data.filter(task => task.status !== 'completed'));
        } else {
          // Use real API
          const response = await fetch(getApiUrl('/tasks/tasks/'), {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            setTasks(data.filter(task => task.status !== 'completed'));
          } else {
            setMessage('Error fetching tasks');
          }
        }
      } catch (error) {
        setMessage(`Error: ${error.message}`);
      } finally {
        setFetchingTasks(false);
      }
    };
    
    fetchTasks();
  }, [token]);
  
  // Get smart schedule suggestions
  const fetchSmartSchedule = async () => {
    setFetchingSuggestions(true);
    setSuggestions([]);
    
    try {
      let queryParams = `date=${selectedDate}`;
      if (selectedTask) {
        queryParams += `&task_id=${selectedTask}`;
      }
      
      if (USE_MOCK_API) {
        // Use mock API
        const mockSuggestions = await mockApi.getSmartScheduleSuggestions(selectedDate, selectedTask);
        setSuggestions(mockSuggestions);
        
        if (mockSuggestions.length === 0) {
          setMessage('No schedule suggestions available for this date.');
        } else {
          setMessage('');
        }
      } else {
        // Use real API
        const response = await fetch(getApiUrl(`/tasks/schedules/smart_schedule/?${queryParams}`), {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setSuggestions(data);
          
          if (data.length === 0) {
            setMessage('No schedule suggestions available for this date.');
          } else {
            setMessage('');
          }
        } else {
          setMessage('Error fetching schedule suggestions');
        }
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setFetchingSuggestions(false);
    }
  };
  
  // Handle scheduling a suggested time slot
  const scheduleSuggestion = async (suggestion) => {
    setLoading(true);
    try {
      const scheduleData = {
        task: suggestion.task,
        start_time: suggestion.start_time,
        end_time: suggestion.end_time,
        all_day: suggestion.all_day || false,
        repeat: 'none'
      };
      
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
          setMessage('Error scheduling task');
        }
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };
  
  // Handle date change
  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setSuggestions([]);
  };
  
  // Handle task selection change
  const handleTaskChange = (e) => {
    setSelectedTask(e.target.value);
    setSuggestions([]);
  };
  
  return (
    <div className="schedule-task-form smart-scheduler">
      <div className="form-header">
        <MagicIcon />
        <h3>AI-Powered Smart Scheduling</h3>
      </div>
      
      {message && (
        <div className={message.includes('Error') ? 'alert alert-error' : 'alert alert-success'}>
          {message.includes('Error') ? null : <CheckCircleIcon />}
          {message}
        </div>
      )}
      
      <div className="form-group">
        <label className="form-label">
          <CalendarIcon />
          Select Date
        </label>
        <input 
          type="date"
          className="form-control"
          value={selectedDate}
          onChange={handleDateChange}
          required
        />
      </div>
      
      <div className="form-group">
        <label className="form-label">
          <TaskIcon />
          Select Task (Optional)
        </label>
        <select 
          className="form-control"
          value={selectedTask}
          onChange={handleTaskChange}
        >
          <option value="">All pending tasks</option>
          {fetchingTasks ? (
            <option disabled>Loading tasks...</option>
          ) : (
            tasks.map(task => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))
          )}
        </select>
      </div>
      
      <div className="form-actions">
        <button 
          type="button" 
          className="btn btn-primary"
          onClick={fetchSmartSchedule}
          disabled={fetchingSuggestions || loading}
        >
          {fetchingSuggestions ? <SpinnerIcon /> : <MagicIcon />}
          Generate Smart Schedule
        </button>
        
        <button 
          type="button" 
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </button>
      </div>
      
      {fetchingSuggestions && (
        <div className="loader-container">
          <SpinnerIcon />
          <p>Generating optimal schedule...</p>
        </div>
      )}
      
      {suggestions.length > 0 && (
        <div className="suggestions-container">
          <h4>Suggested Schedule</h4>
          
          <div className="suggestions-list">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="suggestion-item">
                <div className="suggestion-info">
                  <div className="task-title">{suggestion.task_details.title}</div>
                  <div className="task-time">
                    <ClockIcon />
                    {formatTime(suggestion.start_time)} - {formatTime(suggestion.end_time)}
                  </div>
                  <div className={`task-priority priority-${suggestion.task_details.priority}`}>
                    Priority: {
                      suggestion.task_details.priority === 4 ? 'Urgent' :
                      suggestion.task_details.priority === 3 ? 'High' :
                      suggestion.task_details.priority === 2 ? 'Medium' : 'Low'
                    }
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-success"
                  onClick={() => scheduleSuggestion(suggestion)}
                  disabled={loading}
                >
                  {loading ? <SpinnerIcon /> : 'Schedule'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartScheduler; 