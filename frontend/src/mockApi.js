// Mock API service to simulate backend functionality
// Use this when the backend server is not available

// Sample data
let tasks = [
  {
    id: 1,
    title: "Complete Project Proposal",
    description: "Draft and submit the project proposal document for client approval",
    status: "In Progress",
    priority: "High",
    due_date: "2023-12-15T10:00:00Z"
  },
  {
    id: 2,
    title: "Review Pull Requests",
    description: "Check and merge pending pull requests from the development team",
    status: "Pending",
    priority: "Medium",
    due_date: "2023-12-12T16:30:00Z"
  },
  {
    id: 3,
    title: "Update Documentation",
    description: "Update the API documentation with the latest changes",
    status: "Completed",
    priority: "Low",
    due_date: "2023-12-10T14:00:00Z"
  }
];

let schedules = [
  {
    id: 1,
    task: 1,
    start_time: "2023-12-14T09:00:00Z",
    end_time: "2023-12-14T11:00:00Z",
    all_day: false
  }
];

let nextTaskId = 4;
let nextScheduleId = 2;

// Helper function to simulate API delay
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

// Generate a random ID for new items
const generateId = () => Math.floor(Math.random() * 10000) + 100;

// Format date for consistency
const formatDate = (dateString) => {
  if (!dateString) return null;
  return new Date(dateString).toISOString();
};

// Mock API functions
const mockApi = {
  // Tasks API
  getTasks: async () => {
    await delay();
    return [...tasks];
  },

  createTask: async (taskData) => {
    await delay();
    const newTask = {
      id: generateId(),
      ...taskData,
      due_date: formatDate(taskData.due_date)
    };
    tasks.push(newTask);
    return newTask;
  },

  updateTask: async (taskId, taskData) => {
    await delay();
    const index = tasks.findIndex(task => task.id === taskId);
    if (index === -1) {
      throw new Error('Task not found');
    }
    
    const updatedTask = {
      ...tasks[index],
      ...taskData,
      due_date: formatDate(taskData.due_date)
    };
    
    tasks[index] = updatedTask;
    return updatedTask;
  },

  deleteTask: async (taskId) => {
    await delay();
    const index = tasks.findIndex(task => task.id === taskId);
    if (index === -1) {
      throw new Error('Task not found');
    }
    
    tasks = tasks.filter(task => task.id !== taskId);
    
    // Also delete associated schedules
    schedules = schedules.filter(schedule => schedule.task !== taskId);
    
    return { success: true };
  },

  completeTask: async (taskId) => {
    await delay();
    const index = tasks.findIndex(task => task.id === taskId);
    if (index === -1) {
      throw new Error('Task not found');
    }
    
    const updatedTask = {
      ...tasks[index],
      status: 'Completed'
    };
    
    tasks[index] = updatedTask;
    return updatedTask;
  },

  // Schedules API
  getSchedules: async () => {
    await delay();
    return [...schedules];
  },

  createSchedule: async (scheduleData) => {
    await delay();
    
    // Validate task exists
    const taskExists = tasks.some(task => task.id === parseInt(scheduleData.task));
    if (!taskExists) {
      throw new Error('Task not found');
    }
    
    // Make sure dates are formatted correctly
    const formattedSchedule = {
      id: generateId(),
      task: parseInt(scheduleData.task),
      start_time: formatDate(scheduleData.start_time),
      end_time: formatDate(scheduleData.end_time),
      all_day: Boolean(scheduleData.all_day)
    };
    
    schedules.push(formattedSchedule);
    return formattedSchedule;
  },

  updateSchedule: async (scheduleId, scheduleData) => {
    await delay();
    const index = schedules.findIndex(schedule => schedule.id === scheduleId);
    if (index === -1) {
      throw new Error('Schedule not found');
    }
    
    const updatedSchedule = {
      ...schedules[index],
      ...scheduleData,
      task: parseInt(scheduleData.task),
      start_time: formatDate(scheduleData.start_time),
      end_time: formatDate(scheduleData.end_time),
      all_day: Boolean(scheduleData.all_day)
    };
    
    schedules[index] = updatedSchedule;
    return updatedSchedule;
  },

  deleteSchedule: async (scheduleId) => {
    await delay();
    const index = schedules.findIndex(schedule => schedule.id === scheduleId);
    if (index === -1) {
      throw new Error('Schedule not found');
    }
    
    schedules = schedules.filter(schedule => schedule.id !== scheduleId);
    return { success: true };
  },

  // Authentication API
  login: async (username, password) => {
    await delay();
    // Simple validation
    if (!username || !password) {
      throw new Error('Username and password are required');
    }
    
    // In a real app, we would validate credentials against a database
    return {
      token: 'mock-jwt-token-' + Math.random().toString(36).substring(2, 15),
      user: {
        username,
        email: `${username}@example.com`
      }
    };
  },

  register: async (username, password, email) => {
    await delay();
    // Simple validation
    if (!username || !password || !email) {
      throw new Error('Username, password, and email are required');
    }
    
    // In a real app, we would store the user in a database
    return {
      success: true,
      message: 'User registered successfully'
    };
  }
};

export default mockApi; 