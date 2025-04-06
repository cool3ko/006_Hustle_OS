import React, { useState, useEffect } from 'react';

// Icon components
const TitleIcon = () => (
  <i className="icon fa-solid fa-heading"></i>
);

const DescriptionIcon = () => (
  <i className="icon fa-solid fa-align-left"></i>
);

const PriorityIcon = () => (
  <i className="icon fa-solid fa-flag"></i>
);

const StatusIcon = () => (
  <i className="icon fa-solid fa-tasks"></i>
);

const TaskManager = () => {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 2 });
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load token from localStorage on component mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  // Fetch tasks when token changes
  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [token]);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/tasks/tasks/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
        setMessage('');
      } else {
        const errorData = await response.json();
        setMessage(`Error: ${JSON.stringify(errorData)}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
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
      const response = await fetch('http://localhost:8000/api/tasks/tasks/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newTask)
      });
      
      if (response.ok) {
        setNewTask({ title: '', description: '', priority: 2 });
        fetchTasks();
        setMessage('Task created successfully!');
      } else {
        const errorData = await response.json();
        setMessage(`Error: ${JSON.stringify(errorData)}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const updateTask = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/tasks/tasks/${editingTask.id}/`, {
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
        setMessage('Task updated successfully!');
      } else {
        const errorData = await response.json();
        setMessage(`Error: ${JSON.stringify(errorData)}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/tasks/tasks/${taskId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        fetchTasks();
        setMessage('Task deleted successfully!');
      } else {
        const errorData = await response.json();
        setMessage(`Error: ${JSON.stringify(errorData)}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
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

  const completeTask = async (taskId) => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/tasks/tasks/${taskId}/complete/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        fetchTasks();
        setMessage('Task marked as completed!');
      } else {
        const errorData = await response.json();
        setMessage(`Error: ${JSON.stringify(errorData)}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to get status badge
  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending':
        return <span className="status-badge badge-pending">Pending</span>;
      case 'in_progress':
        return <span className="status-badge badge-in-progress">In Progress</span>;
      case 'completed':
        return <span className="status-badge badge-completed">Completed</span>;
      case 'deferred':
        return <span className="status-badge badge-deferred">Deferred</span>;
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  // Helper function to get priority label
  const getPriorityLabel = (priority) => {
    switch(parseInt(priority)) {
      case 1: return 'Low';
      case 2: return 'Medium';
      case 3: return 'High';
      case 4: return 'Urgent';
      default: return 'Medium';
    }
  };

  return (
    <div>
      <h1>Task Manager</h1>
      
      {!token && (
        <div className="card">
          <div className="card-header">
            <h2>Authentication Required</h2>
          </div>
          <p>Please login first to use the task manager.</p>
          <p>
            Note: After logging in through the Authentication tab, refresh this page to load your token from localStorage.
          </p>
        </div>
      )}
      
      {token && (
        <>
          <div className="card">
            <div className="card-header">
              <h2>{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
            </div>
            <form onSubmit={editingTask ? updateTask : createTask}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Enter task title"
                  value={editingTask ? editingTask.title : newTask.title}
                  onChange={handleInputChange}
                  className="form-control with-icon"
                  required
                />
                <span className="form-icon"><TitleIcon /></span>
              </div>
              
              <div className="form-group">
                <label className="form-label">Description</label>
                <div className="textarea-container">
                  <textarea
                    name="description"
                    placeholder="Enter task description"
                    value={editingTask ? editingTask.description : newTask.description}
                    onChange={handleInputChange}
                    className="form-control with-icon"
                  />
                  <span className="form-icon"><DescriptionIcon /></span>
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  name="priority"
                  value={editingTask ? editingTask.priority : newTask.priority}
                  onChange={handleInputChange}
                  className="form-control with-icon"
                  style={{ maxWidth: '180px' }}
                >
                  <option value={1}>Low</option>
                  <option value={2}>Medium</option>
                  <option value={3}>High</option>
                  <option value={4}>Urgent</option>
                </select>
                <span className="form-icon"><PriorityIcon /></span>
              </div>
              
              {editingTask && (
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    name="status"
                    value={editingTask.status}
                    onChange={handleInputChange}
                    className="form-control with-icon"
                    style={{ maxWidth: '180px' }}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="deferred">Deferred</option>
                  </select>
                  <span className="form-icon"><StatusIcon /></span>
                </div>
              )}
              
              <div>
                <button 
                  type="submit" 
                  className={`btn ${editingTask ? 'btn-success' : 'btn-primary'}`}
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving...' : (editingTask ? 'Update Task' : 'Create Task')}
                </button>
                
                {editingTask && (
                  <button 
                    type="button" 
                    onClick={cancelEditing} 
                    className="btn btn-secondary"
                    style={{ marginLeft: '10px' }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
          
          {message && (
            <div className={`alert ${message.includes('Error') ? 'alert-danger' : 'alert-success'}`}>
              {message}
            </div>
          )}
          
          <div className="card">
            <div className="card-header">
              <h2>Your Tasks</h2>
              <button 
                onClick={fetchTasks} 
                className="btn btn-secondary"
                disabled={isLoading}
              >
                {isLoading ? 'Loading...' : 'Refresh'}
              </button>
            </div>
            
            {tasks.length === 0 ? (
              <p>No tasks found. Create your first task above!</p>
            ) : (
              <div>
                {tasks.map(task => (
                  <div key={task.id} className="task-item">
                    <div className="task-header">
                      <h3 className="task-title">{task.title}</h3>
                      {getStatusBadge(task.status)}
                    </div>
                    
                    <p className="task-description">{task.description}</p>
                    
                    <div className="task-meta">
                      <div>Priority: {getPriorityLabel(task.priority)}</div>
                      {task.due_date && <div>Due: {new Date(task.due_date).toLocaleDateString()}</div>}
                    </div>
                    
                    <div className="task-actions">
                      <button 
                        onClick={() => startEditing(task)} 
                        className="btn btn-primary btn-sm"
                      >
                        Edit
                      </button>
                      
                      {task.status !== 'completed' && (
                        <button 
                          onClick={() => completeTask(task.id)} 
                          className="btn btn-success btn-sm"
                        >
                          Complete
                        </button>
                      )}
                      
                      <button 
                        onClick={() => deleteTask(task.id)} 
                        className="btn btn-danger btn-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default TaskManager; 