
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth API
export const authAPI = {
  register: async (username: string, email: string, password: string) => {
    const response = await api.post('/auth/register', { username, email, password });
    return response.data;
  },
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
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
