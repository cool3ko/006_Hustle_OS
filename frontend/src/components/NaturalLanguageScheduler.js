import React, { useState } from 'react';
import { getApiUrl, USE_MOCK_API } from '../config';
import mockApi from '../mockApi';
import './NaturalLanguageScheduler.css';

const MagicIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M9.5 2.672a.5.5 0 1 0 1 0V.843a.5.5 0 0 0-1 0v1.829Zm4.5.035A.5.5 0 0 0 13.293 2L12 3.293a.5.5 0 1 0 .707.707L14 2.707a.5.5 0 0 0 0-.707Zm-9.61 7.433-3.5-3.5a.5.5 0 0 0-.707 0l-2 2a.5.5 0 0 0 0 .707l3.5 3.5a.5.5 0 0 0 .707 0l2-2a.5.5 0 0 0 0-.707Z"/>
    <path d="M14.828 14.828a3.5 3.5 0 0 1-3.965.771l-4.828-3-3 3a.5.5 0 0 1-.707 0l-.354-.354a.5.5 0 0 1 0-.707l3-3-3-4.828a3.5 3.5 0 0 1 .771-3.965 3.5 3.5 0 0 1 3.957-.717l4.829 2.999 2.999-2.999a.5.5 0 0 1 .707 0l.354.354a.5.5 0 0 1 0 .707l-2.999 2.999 2.999 4.829a3.5 3.5 0 0 1-.717 3.957Z"/>
  </svg>
);

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576 6.636 10.07Zm6.787-8.201L1.591 6.602l4.339 2.76 7.494-7.493Z"/>
  </svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"/>
    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"/>
  </svg>
);

const SpinnerIcon = () => (
  <div className="spinner spinner-sm"></div>
);

const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
    <path d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05z"/>
  </svg>
);

const NaturalLanguageScheduler = ({ token, onScheduleCreated }) => {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [messageType, setMessageType] = useState('');

  // Handle text input change
  const handleInputChange = (e) => {
    setInputText(e.target.value);
  };

  // Parse natural language input and schedule event
  const parseAndSchedule = async () => {
    if (!inputText.trim()) return;
    
    setIsProcessing(true);
    setMessage('');
    setMessageType('');
    
    try {
      if (USE_MOCK_API) {
        // Use mock API to parse natural language and create schedule
        const result = await mockApi.parseNaturalLanguage(inputText);
        
        if (result.success) {
          // Add to history with success status
          addToHistory(inputText, result);
          
          // Clear input
          setInputText('');
          
          // Show success message
          let successMessage = `Scheduled: ${result.title} on ${new Date(result.start_time).toLocaleString()}`;
          if (result.recurrence) {
            successMessage += ` (${result.recurrence})`;
          }
          setMessage(successMessage);
          setMessageType('success');
          
          // Notify parent component
          onScheduleCreated && onScheduleCreated();
        } else {
          setMessage(result.error || "Couldn't understand that. Please try again.");
          setMessageType('error');
        }
      } else {
        // Call real API endpoint for natural language processing
        const response = await fetch(getApiUrl('/tasks/schedules/natural_language/'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ text: inputText })
        });
        
        if (response.ok) {
          const data = await response.json();
          
          // Add to history
          addToHistory(inputText, data);
          
          // Clear input
          setInputText('');
          
          // Show success message
          let successMessage = `Scheduled: ${data.title} on ${new Date(data.start_time).toLocaleString()}`;
          if (data.recurrence) {
            successMessage += ` (${data.recurrence})`;
          }
          setMessage(successMessage);
          setMessageType('success');
          
          // Notify parent component
          onScheduleCreated && onScheduleCreated();
        } else {
          const errorData = await response.json();
          setMessage(errorData.error || "Couldn't understand that. Please try again.");
          setMessageType('error');
        }
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
      setMessageType('error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Add successful schedule to history
  const addToHistory = (input, result) => {
    const newHistoryItem = {
      id: Date.now(),
      input,
      result
    };
    
    setHistory(prev => [newHistoryItem, ...prev].slice(0, 5)); // Keep only the 5 most recent items
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    parseAndSchedule();
  };

  // Render history items
  const renderHistory = () => {
    if (history.length === 0) return null;
    
    return (
      <div className="nl-history">
        <h4>Recent Schedules</h4>
        {history.map(item => (
          <div key={item.id} className="nl-history-item">
            <div className="nl-history-input">{item.input}</div>
            <div className="nl-history-result">
              <ClockIcon />
              <span>
                {new Date(item.result.start_time).toLocaleString()} - {item.result.title}
                {item.result.recurrence && ` (${item.result.recurrence})`}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="nl-scheduler">
      <div className="nl-header">
        <MagicIcon />
        <h3>Smart Schedule</h3>
      </div>
      
      <p className="nl-description">
        Tell me what you need to schedule in plain language.
        <br />
        <em>Example: "I have a dentist appointment tomorrow at 2pm"</em>
        <br />
        <em>Or: "Weekly yoga class every Tuesday at 6pm"</em>
      </p>
      
      <form onSubmit={handleSubmit} className="nl-form">
        <div className="nl-input-container">
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            className="nl-input"
            placeholder="Type your schedule here..."
            disabled={isProcessing}
          />
          <button 
            type="submit" 
            className="nl-submit"
            disabled={isProcessing || !inputText.trim()}
          >
            {isProcessing ? <SpinnerIcon /> : <SendIcon />}
          </button>
        </div>
      </form>
      
      {message && (
        <div className={`nl-message ${messageType}`}>
          {messageType === 'success' && <CheckCircleIcon />}
          {message}
        </div>
      )}
      
      {renderHistory()}
      
      <div className="nl-tips">
        <h4>Tips</h4>
        <ul>
          <li>Include a time like "3pm" or "15:30"</li>
          <li>Specify a day: "tomorrow," "on Tuesday"</li>
          <li>Be clear about the event: "lunch with John"</li>
          <li>Make recurring events: "weekly yoga class," "daily standup at 9am"</li>
        </ul>
      </div>
    </div>
  );
};

export default NaturalLanguageScheduler; 