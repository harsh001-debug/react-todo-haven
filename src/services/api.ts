
import axios from 'axios';

// Determine the API URL based on the environment
// In production, we'll use relative URLs that will work with the deployed setup
// For local development, we need to specify the full URL including the port
const isDevelopment = process.env.NODE_ENV === 'development';
const API_URL = isDevelopment 
  ? 'http://localhost:5000/api'  
  : '/api';  // In production, use relative path

// Flag to use mock API instead of real API (for development/testing)
const USE_MOCK_API = true; // Set to false to use the real API

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    // If the error doesn't have a response object, it's likely a network error
    if (!error.response) {
      console.error('Network Error:', error);
      return Promise.reject({
        message: 'Cannot connect to the server. Please ensure the Flask backend is running on port 5000.',
      });
    }
    return Promise.reject(error);
  }
);

// Mock storage for users (simulating a database)
const mockUsers = JSON.parse(localStorage.getItem('mockUsers') || '[]');

// Mock Auth API functions
const mockAuthAPI = {
  register: async (username: string, email: string, password: string) => {
    // Check if email already exists
    if (mockUsers.some((user: any) => user.email === email)) {
      return Promise.reject({ message: 'Email already registered' });
    }
    
    // Create new user
    const newUser = {
      id: Date.now().toString(),
      username,
      email,
      password, // In a real app, this would be hashed
    };
    
    // Add to mock users
    mockUsers.push(newUser);
    localStorage.setItem('mockUsers', JSON.stringify(mockUsers));
    
    // Return user info without password
    const { password: _, ...userWithoutPassword } = newUser;
    return { success: true, user: userWithoutPassword };
  },
  
  login: async (email: string, password: string) => {
    // Find user
    const user = mockUsers.find((user: any) => user.email === email && user.password === password);
    
    if (!user) {
      return Promise.reject({ message: 'Invalid credentials' });
    }
    
    // Return user info without password
    const { password: _, ...userWithoutPassword } = user;
    return { success: true, user: userWithoutPassword };
  },
};

// Auth API
export const authAPI = {
  register: async (username: string, email: string, password: string) => {
    try {
      if (USE_MOCK_API) {
        return await mockAuthAPI.register(username, email, password);
      }
      
      const response = await api.post('/auth/register', { username, email, password });
      return response.data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },
  login: async (email: string, password: string) => {
    try {
      if (USE_MOCK_API) {
        return await mockAuthAPI.login(email, password);
      }
      
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },
};

// Mock Todo API functions
const mockTodoAPI = {
  getTodos: async (userId: string) => {
    const todos = JSON.parse(localStorage.getItem(`todos_${userId}`) || '[]');
    return { success: true, todos };
  },
  addTodo: async (userId: string, text: string, priority: 'low' | 'medium' | 'high', category?: string) => {
    const todos = JSON.parse(localStorage.getItem(`todos_${userId}`) || '[]');
    const newTodo = {
      id: Date.now().toString(),
      text,
      completed: false,
      createdAt: new Date().toISOString(),
      priority,
      category
    };
    todos.unshift(newTodo);
    localStorage.setItem(`todos_${userId}`, JSON.stringify(todos));
    return { success: true, todo: newTodo };
  },
  updateTodo: async (todoId: string, userId: string, updates: any) => {
    const todos = JSON.parse(localStorage.getItem(`todos_${userId}`) || '[]');
    const todoIndex = todos.findIndex((todo: any) => todo.id === todoId);
    if (todoIndex === -1) return { success: false, message: 'Todo not found' };
    
    todos[todoIndex] = { ...todos[todoIndex], ...updates };
    localStorage.setItem(`todos_${userId}`, JSON.stringify(todos));
    return { success: true, todo: todos[todoIndex] };
  },
  toggleTodo: async (todoId: string, userId: string, completed: boolean) => {
    return mockTodoAPI.updateTodo(todoId, userId, { completed });
  },
  deleteTodo: async (todoId: string, userId: string) => {
    const todos = JSON.parse(localStorage.getItem(`todos_${userId}`) || '[]');
    const filteredTodos = todos.filter((todo: any) => todo.id !== todoId);
    localStorage.setItem(`todos_${userId}`, JSON.stringify(filteredTodos));
    return { success: true };
  }
};

// Todo API
export const todoAPI = {
  getTodos: async (userId: string) => {
    if (USE_MOCK_API) {
      return mockTodoAPI.getTodos(userId);
    }
    const response = await api.get(`/todos?userId=${userId}`);
    return response.data;
  },
  addTodo: async (userId: string, text: string, priority: 'low' | 'medium' | 'high', category?: string) => {
    if (USE_MOCK_API) {
      return mockTodoAPI.addTodo(userId, text, priority, category);
    }
    const response = await api.post('/todos', { userId, text, priority, category });
    return response.data;
  },
  updateTodo: async (todoId: string, userId: string, updates: any) => {
    if (USE_MOCK_API) {
      return mockTodoAPI.updateTodo(todoId, userId, updates);
    }
    const response = await api.put(`/todos/${todoId}`, { userId, ...updates });
    return response.data;
  },
  toggleTodo: async (todoId: string, userId: string, completed: boolean) => {
    if (USE_MOCK_API) {
      return mockTodoAPI.toggleTodo(todoId, userId, completed);
    }
    const response = await api.put(`/todos/${todoId}`, { userId, completed });
    return response.data;
  },
  deleteTodo: async (todoId: string, userId: string) => {
    if (USE_MOCK_API) {
      return mockTodoAPI.deleteTodo(todoId, userId);
    }
    const response = await api.delete(`/todos/${todoId}?userId=${userId}`);
    return response.data;
  },
};

export default api;
