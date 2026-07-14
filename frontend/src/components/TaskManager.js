import React, { useState, useEffect } from 'react';
import './TaskManager.css';
import ScheduleTask from './ScheduleTask';
import { getApiUrl, USE_MOCK_API } from '../config';
import mockApi from '../mockApi';

// Icon components
const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z"/>
  </svg>
);

const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z"/>
  </svg>
);

const DeleteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
    <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
  </svg>
);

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

const FilterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M6 10.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5zm-2-3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm-2-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z"/>
  </svg>
);

const SpinnerIcon = () => (
  <div className="spinner spinner-sm"></div>
);

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
  </svg>
);

const TaskManager = ({ token }) => {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 2,
    status: 'pending',
    due_date: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [editingTask, setEditingTask] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [schedulingTask, setSchedulingTask] = useState(null);
  const [viewMode, setViewMode] = useState('board');
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: [],
    priority: []
  });
  const [sortBy, setSortBy] = useState('due_date');
  const [sortDirection, setSortDirection] = useState('asc');

  // Fetch tasks when token changes
  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      if (USE_MOCK_API) {
        // Use mock API
        const data = await mockApi.getTasks();
        setTasks(data);
        setMessage({ type: '', text: '' });
      } else {
        // Use real API
        const response = await fetch(getApiUrl('/tasks/tasks/'), {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setTasks(data);
          setMessage({ type: '', text: '' });
        } else {
          let errorMessage = '';
          try {
            const errorData = await response.json();
            errorMessage = JSON.stringify(errorData);
          } catch (e) {
            // If response is not JSON
            errorMessage = `Server returned: ${response.status} ${response.statusText}`;
          }
          setMessage({ type: 'alert-danger', text: `Error: ${errorMessage}` });
        }
      }
    } catch (error) {
      setMessage({ type: 'alert-danger', text: `Error: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (editingTask) {
      setEditingTask({
        ...editingTask,
        [name]: value
      });
    } else {
      setNewTask({
        ...newTask,
        [name]: value
      });
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (USE_MOCK_API) {
        // Use mock API
        await mockApi.createTask(newTask);
        setNewTask({ title: '', description: '', priority: 2, status: 'pending', due_date: '' });
        fetchTasks();
        setMessage({ type: 'alert-success', text: 'Task created successfully!' });
      } else {
        // Use real API
        const response = await fetch(getApiUrl('/tasks/tasks/'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(newTask)
        });
        
        if (response.ok) {
          setNewTask({ title: '', description: '', priority: 2, status: 'pending', due_date: '' });
          fetchTasks();
          setMessage({ type: 'alert-success', text: 'Task created successfully!' });
        } else {
          let errorMessage = '';
          try {
            const errorData = await response.json();
            errorMessage = JSON.stringify(errorData);
          } catch (e) {
            // If response is not JSON
            errorMessage = `Server returned: ${response.status} ${response.statusText}`;
          }
          setMessage({ type: 'alert-danger', text: `Error: ${errorMessage}` });
        }
      }
    } catch (error) {
      setMessage({ type: 'alert-danger', text: `Error: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const updateTask = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (USE_MOCK_API) {
        // Use mock API
        await mockApi.updateTask(editingTask.id, editingTask);
        setEditingTask(null);
        fetchTasks();
        setMessage({ type: 'alert-success', text: 'Task updated successfully!' });
      } else {
        // Use real API
        const response = await fetch(getApiUrl(`/tasks/tasks/${editingTask.id}/`), {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(editingTask)
        });
        
        if (response.ok) {
          setEditingTask(null);
          fetchTasks();
          setMessage({ type: 'alert-success', text: 'Task updated successfully!' });
        } else {
          let errorMessage = '';
          try {
            const errorData = await response.json();
            errorMessage = JSON.stringify(errorData);
          } catch (e) {
            // If response is not JSON
            errorMessage = `Server returned: ${response.status} ${response.statusText}`;
          }
          setMessage({ type: 'alert-danger', text: `Error: ${errorMessage}` });
        }
      }
    } catch (error) {
      setMessage({ type: 'alert-danger', text: `Error: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    setIsLoading(true);
    try {
      if (USE_MOCK_API) {
        // Use mock API
        await mockApi.deleteTask(taskId);
        fetchTasks();
        setMessage({ type: 'alert-success', text: 'Task deleted successfully!' });
      } else {
        // Use real API
        const response = await fetch(getApiUrl(`/tasks/tasks/${taskId}/`), {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          fetchTasks();
          setMessage({ type: 'alert-success', text: 'Task deleted successfully!' });
        } else {
          let errorMessage = '';
          try {
            const errorData = await response.json();
            errorMessage = JSON.stringify(errorData);
          } catch (e) {
            // If response is not JSON
            errorMessage = `Server returned: ${response.status} ${response.statusText}`;
          }
          setMessage({ type: 'alert-danger', text: `Error: ${errorMessage}` });
        }
      }
    } catch (error) {
      setMessage({ type: 'alert-danger', text: `Error: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const startEditing = (task) => {
    setEditingTask(task);
  };

  const cancelEditing = () => {
    setEditingTask(null);
  };

  const startScheduling = (task) => {
    setSchedulingTask(task);
  };

  const cancelScheduling = () => {
    setSchedulingTask(null);
  };

  const handleScheduleSuccess = () => {
    setSchedulingTask(null);
    setMessage({ type: 'alert-success', text: 'Task scheduled successfully!' });
    fetchTasks();
  };

  const completeTask = async (taskId) => {
    setIsLoading(true);
    try {
      if (USE_MOCK_API) {
        // Use mock API
        await mockApi.completeTask(taskId);
        fetchTasks();
        setMessage({ type: 'alert-success', text: 'Task marked as completed!' });
      } else {
        // Use real API
        const response = await fetch(getApiUrl(`/tasks/tasks/${taskId}/complete/`), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          fetchTasks();
          setMessage({ type: 'alert-success', text: 'Task marked as completed!' });
        } else {
          let errorMessage = '';
          try {
            const data = await response.json();
            errorMessage = data.detail || 'Failed to mark task as completed';
          } catch {
            errorMessage = `Server returned: ${response.status} ${response.statusText}`;
          }
          setMessage({ type: 'alert-danger', text: `Error: ${errorMessage}` });
        }
      }
    } catch (error) {
      setMessage({ type: 'alert-danger', text: `Error: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const uncompleteTask = async (taskId) => {
    setIsLoading(true);
    try {
      if (USE_MOCK_API) {
        // Use mock API
        await mockApi.uncompleteTask(taskId);
        fetchTasks();
        setMessage({ type: 'alert-success', text: 'Task marked as not completed!' });
      } else {
        // Use real API
        const response = await fetch(getApiUrl(`/tasks/tasks/${taskId}/`), {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status: 'pending' })
        });
        
        if (response.ok) {
          fetchTasks();
          setMessage({ type: 'alert-success', text: 'Task marked as not completed!' });
        } else {
          let errorMessage = '';
          try {
            const data = await response.json();
            errorMessage = data.detail || 'Failed to change task status';
          } catch {
            errorMessage = `Server returned: ${response.status} ${response.statusText}`;
          }
          setMessage({ type: 'alert-danger', text: `Error: ${errorMessage}` });
        }
      }
    } catch (error) {
      setMessage({ type: 'alert-danger', text: `Error: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  // Filter tasks based on active tab, search query, and filters
  const filteredTasks = tasks.filter(task => {
    if (activeTab === 'completed' && task.status !== 'completed') return false;
    if (activeTab === 'pending' && task.status === 'completed') return false;
    
    // Then filter by search query
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    // Then apply additional filters
    if (filters.status.length > 0 && !filters.status.includes(task.status)) {
      return false;
    }
    
    if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) {
      return false;
    }
    
    return true;
  });
  
  // Sort the filtered tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'due_date') {
      const dateA = a.due_date ? new Date(a.due_date) : new Date(0);
      const dateB = b.due_date ? new Date(b.due_date) : new Date(0);
      comparison = dateA - dateB;
    } else if (sortBy === 'priority') {
      comparison = Number(a.priority) - Number(b.priority);
    } else if (sortBy === 'title') {
      comparison = a.title.localeCompare(b.title);
    }
    
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  // Toggle a filter value
  const toggleFilter = (type, value) => {
    setFilters(prevFilters => {
      const newFilters = { ...prevFilters };
      if (newFilters[type].includes(value)) {
        newFilters[type] = newFilters[type].filter(v => v !== value);
      } else {
        newFilters[type] = [...newFilters[type], value];
      }
      return newFilters;
    });
  };

  // Change the sorting
  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setFilters({
      status: [],
      priority: []
    });
    setSearchQuery('');
  };

  return (
    <div className="task-manager-container">
      <div className="task-manager-header">
        <div className="task-header-title">
          <h1>Task Manager</h1>
          <p className="task-subtitle">Manage your tasks and stay organized</p>
        </div>
        
        <div className="task-actions">
          <button 
            className="btn btn-primary" 
            onClick={() => {
              setEditingTask(null);
              document.getElementById('new-task-form').scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <PlusIcon /> New Task
          </button>
        </div>
      </div>
      
      <div className="view-toggle" style={{marginBottom: '1rem'}}>
        <button className={`view-toggle-btn ${viewMode === 'board' ? 'active' : ''}`} onClick={() => setViewMode('board')}>
          ⊞ Board
        </button>
        <button className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
          ☰ List
        </button>
      </div>

      <div className="tasks-toolbar">
        <div className="tabs-container">
          <button 
            className={`tab-button ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Tasks
            <span className="task-count">{tasks.length}</span>
          </button>
          <button
            className={`tab-button ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            Pending
            <span className="task-count">
              {tasks.filter(task => task.status !== 'completed').length}
            </span>
          </button>
          <button
            className={`tab-button ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            Completed
            <span className="task-count">
              {tasks.filter(task => task.status === 'completed').length}
            </span>
          </button>
        </div>
        
        <div className="task-toolbar-actions">
          <div className="search-container">
            <span className="search-icon">
              <SearchIcon />
            </span>
            <input 
              type="text" 
              className="search-input"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                className="search-clear"
                onClick={() => setSearchQuery('')}
              >
                ×
              </button>
            )}
          </div>
          
          <div className="filter-container">
            <button 
              className={`btn btn-outline ${filtersOpen ? 'active' : ''}`}
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <FilterIcon /> Filter
              {(filters.status.length > 0 || filters.priority.length > 0) && (
                <span className="filter-badge">
                  {filters.status.length + filters.priority.length}
                </span>
              )}
            </button>
            
            {filtersOpen && (
              <div className="filter-dropdown">
                <div className="filter-group">
                  <h4>Status</h4>
                  <div className="filter-options">
                    {['pending', 'in_progress', 'completed'].map(status => (
                      <div className="filter-option" key={status}>
                        <input 
                          type="checkbox" 
                          id={`status-${status}`}
                          checked={filters.status.includes(status)}
                          onChange={() => toggleFilter('status', status)}
                        />
                        <label htmlFor={`status-${status}`}>
                          {status}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="filter-group">
                  <h4>Priority</h4>
                  <div className="filter-options">
                    {[4, 3, 2, 1].map(priority => (
                      <div className="filter-option" key={priority}>
                        <input 
                          type="checkbox" 
                          id={`priority-${priority}`}
                          checked={filters.priority.includes(priority)}
                          onChange={() => toggleFilter('priority', priority)}
                        />
                        <label htmlFor={`priority-${priority}`}>
                          {priority}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="filter-group">
                  <h4>Sort By</h4>
                  <div className="sort-options">
                    <button 
                      className={`sort-option ${sortBy === 'due_date' ? 'active' : ''}`}
                      onClick={() => handleSortChange('due_date')}
                    >
                      Due Date {sortBy === 'due_date' && (
                        sortDirection === 'asc' ? '↑' : '↓'
                      )}
                    </button>
                    <button 
                      className={`sort-option ${sortBy === 'priority' ? 'active' : ''}`}
                      onClick={() => handleSortChange('priority')}
                    >
                      Priority {sortBy === 'priority' && (
                        sortDirection === 'asc' ? '↑' : '↓'
                      )}
                    </button>
                    <button 
                      className={`sort-option ${sortBy === 'title' ? 'active' : ''}`}
                      onClick={() => handleSortChange('title')}
                    >
                      Title {sortBy === 'title' && (
                        sortDirection === 'asc' ? '↑' : '↓'
                      )}
                    </button>
                  </div>
                </div>
                
                <div className="filter-actions">
                  <button 
                    className="btn btn-sm btn-secondary"
                    onClick={resetFilters}
                  >
                    Reset Filters
                  </button>
                  <button 
                    className="btn btn-sm btn-primary"
                    onClick={() => setFiltersOpen(false)}
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {message.text && (
        <div className={`alert ${message.type}`}>
          {message.text}
        </div>
      )}
      
      {viewMode === 'board' ? (() => {
        const COLUMNS = [
          { status: 'pending',    label: 'To Do',       color: '#3B82F6' },
          { status: 'in_progress', label: 'In Progress', color: '#F59E0B' },
          { status: 'deferred',   label: 'Review',      color: '#8B5CF6' },
          { status: 'completed',  label: 'Done',        color: '#10B981' },
        ];
        const priorityLabel = (p) => p === 4 ? 'Urgent' : p === 3 ? 'High' : p === 2 ? 'Medium' : 'Low';
        return (
          <div className="kanban-board">
            {COLUMNS.map(col => {
              const colTasks = sortedTasks.filter(t => t.status === col.status);
              return (
                <div key={col.status} className="kanban-column">
                  <div className="kanban-column-header">
                    <div className="kanban-col-dot" style={{background: col.color}}></div>
                    <span className="kanban-col-title">{col.label}</span>
                    <span className="kanban-col-count">{colTasks.length}</span>
                  </div>
                  {isLoading ? (
                    <div className="kanban-empty">Loading...</div>
                  ) : colTasks.length === 0 ? (
                    <div className="kanban-empty">No tasks here</div>
                  ) : colTasks.map(task => (
                    <div key={task.id} className="kanban-card">
                      <div className="kanban-card-title">{task.title}</div>
                      {task.description && (
                        <div className="kanban-card-desc">{task.description}</div>
                      )}
                      <div className="kanban-card-tags">
                        <span className={`kanban-tag priority-${task.priority}`}>{priorityLabel(task.priority)}</span>
                      </div>
                      <div className="kanban-card-footer">
                        <span className="kanban-due">
                          {task.due_date ? new Date(task.due_date).toLocaleDateString() : ''}
                        </span>
                        <div className="kanban-actions">
                          {task.status !== 'completed' && (
                            <button className="kanban-action-btn complete" onClick={() => completeTask(task.id)} title="Complete">✓</button>
                          )}
                          {task.status === 'completed' && (
                            <button className="kanban-action-btn" onClick={() => uncompleteTask(task.id)} title="Reopen">↩</button>
                          )}
                          <button className="kanban-action-btn" onClick={() => startEditing(task)} title="Edit">✎</button>
                          <button className="kanban-action-btn" onClick={() => startScheduling(task)} title="Schedule">📅</button>
                          <button className="kanban-action-btn delete" onClick={() => deleteTask(task.id)} title="Delete">×</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        );
      })() : (
        <div className="task-list-container">
          {isLoading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading tasks...</p>
            </div>
          ) : sortedTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z"/>
                  <path d="M5.255 5.786a.237.237 0 0 0 .241.247h.825c.138 0 .248-.113.266-.25.09-.656.54-1.134 1.342-1.134.686 0 1.314.343 1.314 1.168 0 .635-.374.927-.965 1.371-.673.489-1.206 1.06-1.168 1.987l.003.217a.25.25 0 0 0 .25.246h.811a.25.25 0 0 0 .25-.25v-.105c0-.718.273-.927 1.01-1.486.609-.463 1.244-.977 1.244-2.056 0-1.511-1.276-2.241-2.673-2.241-1.267 0-2.655.59-2.75 2.286zm1.557 5.763c0 .533.425.927 1.01.927.609 0 1.028-.394 1.028-.927 0-.552-.42-.94-1.029-.94-.584 0-1.009.388-1.009.94z"/>
                </svg>
              </div>
              <h2>No tasks found</h2>
              {searchQuery || filters.status.length > 0 || filters.priority.length > 0 ? (
                <p>Try adjusting your search or filters to find tasks</p>
              ) : (
                <p>Create your first task to get started</p>
              )}
              <button
                className="btn btn-primary"
                onClick={() => {
                  resetFilters();
                  setEditingTask(null);
                  document.getElementById('new-task-form').scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <PlusIcon /> Create New Task
              </button>
            </div>
          ) : (
            <div className="task-grid">
              {sortedTasks.map(task => (
                <div
                  key={task.id}
                  className={`task-card ${task.status === 'completed' ? 'completed' : ''} priority-${task.priority}`}
                >
                  <div className="task-card-header">
                    <span className={`status-badge status-${task.status}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                    <span className={`priority-badge priority-${task.priority}`}>
                      {task.priority === 4 ? 'Urgent' : task.priority === 3 ? 'High' : task.priority === 2 ? 'Medium' : 'Low'}
                    </span>
                  </div>

                  <div className="task-card-body">
                    <h3 className="task-title">{task.title}</h3>
                    <p className="task-description">
                      {task.description || "No description provided."}
                    </p>
                  </div>

                  {task.due_date && (
                    <div className="task-due-date">
                      <ClockIcon />
                      <span>{new Date(task.due_date).toLocaleDateString()}</span>
                    </div>
                  )}

                  <div className="task-card-actions">
                    {task.status !== 'completed' ? (
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => completeTask(task.id)}
                        title="Mark as completed"
                      >
                        <CheckIcon />
                      </button>
                    ) : (
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => uncompleteTask(task.id)}
                        title="Mark as not completed"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10.5 5.5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1h5zM2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2zm2-1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H4z"/>
                        </svg>
                      </button>
                    )}

                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => startEditing(task)}
                      title="Edit task"
                    >
                      <EditIcon />
                    </button>

                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => startScheduling(task)}
                      title="Schedule task"
                    >
                      <CalendarIcon />
                    </button>

                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => deleteTask(task.id)}
                      title="Delete task"
                    >
                      <DeleteIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      <div id="new-task-form" className="task-form-container">
        <div className="task-form-card">
          <div className="task-form-header">
            <h2>{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
          </div>
          
          <form onSubmit={editingTask ? updateTask : createTask}>
            <div className="task-form-body">
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  className="form-control"
                  placeholder="Task title"
                  value={editingTask ? editingTask.title : newTask.title}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  className="form-control"
                  placeholder="Task description"
                  value={editingTask ? editingTask.description : newTask.description}
                  onChange={handleInputChange}
                  rows="3"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="priority">Priority</label>
                  <select
                    id="priority"
                    name="priority"
                    className="form-control"
                    value={editingTask ? editingTask.priority : newTask.priority}
                    onChange={handleInputChange}
                  >
                    <option value={1}>Low</option>
                    <option value={2}>Medium</option>
                    <option value={3}>High</option>
                    <option value={4}>Urgent</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    name="status"
                    className="form-control"
                    value={editingTask ? editingTask.status : newTask.status}
                    onChange={handleInputChange}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="deferred">Deferred</option>
                  </select>
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="due_date">Due Date</label>
                <input
                  type="datetime-local"
                  id="due_date"
                  name="due_date"
                  className="form-control"
                  value={editingTask ? editingTask.due_date?.slice(0, 16) || '' : newTask.due_date}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            
            <div className="task-form-actions">
              {editingTask ? (
                <>
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={cancelEditing}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={isLoading}
                  >
                    {isLoading ? <SpinnerIcon /> : 'Update Task'}
                  </button>
                </>
              ) : (
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? <SpinnerIcon /> : 'Create Task'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
      
      {schedulingTask && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Schedule Task: {schedulingTask.title}</h2>
              <button 
                className="modal-close" 
                onClick={cancelScheduling}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <ScheduleTask 
                token={token}
                task={schedulingTask}
                onSuccess={handleScheduleSuccess}
                onCancel={cancelScheduling}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskManager; 