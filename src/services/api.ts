
import axios from 'axios';

// Determine the API URL based on the environment
// In production, we'll use relative URLs that will work with the deployed setup
// For local development, we need to specify the full URL including the port
const isDevelopment = process.env.NODE_ENV === 'development';
const API_URL = isDevelopment 
  ? 'http://localhost:5000/api'  
  : '/api';  // In production, use relative path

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

// Auth API
export const authAPI = {
  register: async (username: string, email: string, password: string) => {
    try {
      const response = await api.post('/auth/register', { username, email, password });
      return response.data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },
  login: async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },
};

// Todo API
export const todoAPI = {
  getTodos: async (userId: string) => {
    const response = await api.get(`/todos?userId=${userId}`);
    return response.data;
  },
  addTodo: async (userId: string, text: string, priority: 'low' | 'medium' | 'high', category?: string) => {
    const response = await api.post('/todos', { userId, text, priority, category });
    return response.data;
  },
  updateTodo: async (todoId: string, userId: string, updates: any) => {
    const response = await api.put(`/todos/${todoId}`, { userId, ...updates });
    return response.data;
  },
  toggleTodo: async (todoId: string, userId: string, completed: boolean) => {
    const response = await api.put(`/todos/${todoId}`, { userId, completed });
    return response.data;
  },
  deleteTodo: async (todoId: string, userId: string) => {
    const response = await api.delete(`/todos/${todoId}?userId=${userId}`);
    return response.data;
  },
};

export default api;
