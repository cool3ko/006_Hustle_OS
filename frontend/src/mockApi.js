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

let nextTaskId = 4; // eslint-disable-line no-unused-vars
let nextScheduleId = 2; // eslint-disable-line no-unused-vars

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
  },

  /**
   * Get AI-generated smart schedule suggestions
   * @param {string} date - The date to generate suggestions for
   * @param {number|null} taskId - Optional specific task to schedule
   * @returns {Promise<Array>} - Array of suggested schedules
   */
  getSmartScheduleSuggestions: async (date, taskId = null) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Get some tasks to schedule
    let tasksToSchedule = [];
    if (taskId) {
      // If specific task requested, use that one
      const task = tasks.find(t => t.id === parseInt(taskId));
      if (task) {
        tasksToSchedule = [task];
      }
    } else {
      // Otherwise get top priority incomplete tasks
      tasksToSchedule = tasks
        .filter(t => t.status !== 'Completed')
        .sort((a, b) => b.priority - a.priority)
        .slice(0, 3);
    }
    
    // Generate suggested time slots
    const suggestions = [];
    
    // Get the selected date object
    const selectedDate = new Date(date);
    // Reset the time to start of day
    selectedDate.setHours(0, 0, 0, 0);
    
    // Fake time slots throughout the day
    const timeSlots = [
      { start: 9, end: 10.5 },   // 9:00 AM - 10:30 AM
      { start: 11, end: 12 },    // 11:00 AM - 12:00 PM
      { start: 13, end: 14.5 },  // 1:00 PM - 2:30 PM
      { start: 15, end: 16 },    // 3:00 PM - 4:00 PM
      { start: 16.5, end: 18 }   // 4:30 PM - 6:00 PM
    ];
    
    // Assign tasks to time slots
    tasksToSchedule.forEach((task, index) => {
      if (index < timeSlots.length) {
        const slot = timeSlots[index];
        
        // Convert hours to milliseconds for date arithmetic
        const startTime = new Date(selectedDate);
        startTime.setHours(Math.floor(slot.start));
        startTime.setMinutes((slot.start % 1) * 60);
        
        const endTime = new Date(selectedDate);
        endTime.setHours(Math.floor(slot.end));
        endTime.setMinutes((slot.end % 1) * 60);
        
        suggestions.push({
          task: task.id,
          task_details: {
            id: task.id,
            title: task.title,
            priority: task.priority,
            status: task.status,
            estimated_hours: task.estimated_hours || 1
          },
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          all_day: false
        });
      }
    });
    
    return suggestions;
  },

  /**
   * Parse natural language input and create a schedule
   * @param {string} text - Natural language text input
   * @returns {Object} - Result with success status and schedule details
   */
  parseNaturalLanguage: async function(text) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    try {
      console.log("Processing natural language input:", text);
      const lowerText = text.toLowerCase();
      
      // Look for recurrence patterns
      const dailyRegex = /(?:every|each)\s*day|daily/i;
      const weeklyRegex = /(?:every|each)\s*week|weekly/i;
      const biweeklyRegex = /(?:every|each)\s*(other|second)\s*week|bi-?weekly/i;
      const monthlyRegex = /(?:every|each)\s*month|monthly/i;
      const yearlyRegex = /(?:every|each)\s*year|yearly|annually/i;
      
      // Check for recurrence
      let recurrence = null;
      if (dailyRegex.test(lowerText)) {
        recurrence = 'daily';
        console.log("Found daily recurrence pattern");
      } else if (biweeklyRegex.test(lowerText)) {
        recurrence = 'biweekly';
        console.log("Found bi-weekly recurrence pattern");
      } else if (weeklyRegex.test(lowerText)) {
        recurrence = 'weekly';
        console.log("Found weekly recurrence pattern");
      } else if (monthlyRegex.test(lowerText)) {
        recurrence = 'monthly';
        console.log("Found monthly recurrence pattern");
      } else if (yearlyRegex.test(lowerText)) {
        recurrence = 'yearly';
        console.log("Found yearly recurrence pattern");
      }
      
      // Look for time indicators - match more patterns like "at 3", "3 o'clock", etc.
      const timeRegex = /(\d{1,2})(?::\d{2}|\s*o'clock|\s*oclock)?\s*(am|pm|morning|afternoon|evening|night)?/i;
      const timeMatch = lowerText.match(timeRegex);
      console.log("Time match:", timeMatch);
      
      // Look for day indicators
      const todayRegex = /today/i;
      const tomorrowRegex = /tomorrow/i;
      const weekdayRegex = /(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i;
      
      let scheduledDate = new Date();
      console.log("Initial date:", scheduledDate);
      
      // Determine the day
      if (tomorrowRegex.test(lowerText)) {
        scheduledDate.setDate(scheduledDate.getDate() + 1);
        console.log("Scheduled for tomorrow:", scheduledDate);
      } else if (weekdayRegex.test(lowerText)) {
        const weekdayMatch = lowerText.match(weekdayRegex);
        console.log("Weekday match:", weekdayMatch);
        if (weekdayMatch) {
          const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
          const targetDay = weekdays.indexOf(weekdayMatch[0].toLowerCase());
          const currentDay = scheduledDate.getDay();
          let daysToAdd = targetDay - currentDay;
          if (daysToAdd <= 0) daysToAdd += 7; // Next week if the day has passed
          scheduledDate.setDate(scheduledDate.getDate() + daysToAdd);
          console.log(`Scheduled for ${weekdayMatch[0]}:`, scheduledDate);
        }
      } else {
        console.log("No specific day mentioned, using today");
      }
      
      // Determine the time
      if (timeMatch) {
        let hours = parseInt(timeMatch[1]);
        let minutes = 0;
        
        // Check if there's a colon and minutes in the match
        const fullTimeString = timeMatch[0];
        if (fullTimeString.includes(':')) {
          const minuteMatch = fullTimeString.match(/:(\d{2})/);
          if (minuteMatch && minuteMatch[1]) {
            minutes = parseInt(minuteMatch[1]);
          }
        }
        
        const period = timeMatch[2];
        
        console.log(`Time parsing - Hours: ${hours}, Minutes: ${minutes}, Period: ${period}`);
        
        // Handle AM/PM
        if (period) {
          const periodLower = period.toLowerCase();
          // Convert to 24-hour format for PM times
          if ((periodLower === 'pm' || 
               periodLower === 'evening' || 
               periodLower === 'night' || 
               periodLower === 'afternoon') && hours < 12) {
            hours += 12;
            console.log(`Converted to PM time: ${hours}:${minutes}`);
          } 
          // Handle 12 AM -> 0 hours
          else if ((periodLower === 'am' || periodLower === 'morning') && hours === 12) {
            hours = 0;
            console.log(`Converted 12 AM to 0:${minutes}`);
          }
          // Auto-convert single-digit hours in afternoon/evening
          else if (!periodLower.match(/am|pm/) && hours <= 7 && 
                   (periodLower === 'afternoon' || periodLower === 'evening')) {
            hours += 12;
            console.log(`Assumed PM for afternoon/evening time: ${hours}:${minutes}`);
          }
        } 
        // If no AM/PM specified but hours are small (1-7), assume PM
        else if (hours >= 1 && hours <= 7) {
          hours += 12;
          console.log(`No AM/PM specified for ${hours-12}, assuming PM: ${hours}:${minutes}`);
        }
        
        scheduledDate.setHours(hours, minutes, 0, 0);
        console.log("Final time set:", scheduledDate);
      } else {
        // Default to 9 AM if no time specified
        scheduledDate.setHours(9, 0, 0, 0);
        console.log("No time specified, defaulting to 9 AM:", scheduledDate);
      }
      
      // Determine the title - remove time and day references
      let title = text
        .replace(timeRegex, '')
        .replace(todayRegex, '')
        .replace(tomorrowRegex, '')
        .replace(weekdayRegex, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      console.log("Initial title after removing time/day references:", title);
      
      // Also remove recurrence references
      if (recurrence) {
        title = title
          .replace(dailyRegex, '')
          .replace(weeklyRegex, '')
          .replace(biweeklyRegex, '')
          .replace(monthlyRegex, '')
          .replace(yearlyRegex, '')
          .replace(/\s+/g, ' ')
          .trim();
        
        console.log("Title after removing recurrence patterns:", title);
      }
      
      // Clean up common phrases
      title = title
        .replace(/i have/i, '')
        .replace(/i need to/i, '')
        .replace(/i need/i, '')
        .replace(/i should/i, '')
        .replace(/i must/i, '')
        .replace(/i'm going to/i, '')
        .replace(/i am going to/i, '')
        .replace(/going to/i, '')
        .replace(/schedule/i, '')
        .replace(/at/i, '')
        .replace(/on/i, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      console.log("Final title after cleanup:", title);
      
      // If title is empty or too short, use a default
      if (!title || title.length < 2) {
        title = "Event";
        console.log("Title too short, using default: Event");
      }
      
      // Calculate end time (1 hour after start by default)
      const endDate = new Date(scheduledDate);
      endDate.setHours(endDate.getHours() + 1);
      
      // Create the new schedule object
      const newSchedule = {
        id: String(Date.now()), // Generate a unique ID
        title: title.charAt(0).toUpperCase() + title.slice(1), // Capitalize first letter
        start_time: scheduledDate.toISOString(),
        end_time: endDate.toISOString(),
        all_day: false,
        task_id: null, // This would be linked to a task in a real implementation
        recurrence: recurrence
      };
      
      console.log("Created new schedule:", newSchedule);
      
      // Add to our schedules array
      schedules.push(newSchedule);
      console.log("Added to schedules array. Total schedules:", schedules.length);
      
      return {
        success: true,
        ...newSchedule
      };
    } catch (error) {
      console.error("Error parsing natural language:", error);
      return {
        success: false,
        error: "Couldn't understand that. Please try again with a clearer time and event description."
      };
    }
  }
};

export default mockApi; 