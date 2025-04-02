import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from './AuthContext';
import { todoAPI } from '@/services/api';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  category?: string;
}

interface TodoContextType {
  todos: Todo[];
  addTodo: (text: string, priority: 'low' | 'medium' | 'high', category?: string) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  editTodo: (id: string, text: string, priority: 'low' | 'medium' | 'high', category?: string) => void;
  isLoading: boolean;
  completedCount: number;
  pendingCount: number;
  categories: string[];
  todayTodos: Todo[];
  highPriorityCount: number;
}

const TodoContext = createContext<TodoContextType | undefined>(undefined);

interface TodoProviderProps {
  children: ReactNode;
}

export const TodoProvider = ({ children }: TodoProviderProps) => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  
  // Load todos from API on initial load
  useEffect(() => {
    if (user) {
      fetchTodos();
    }
  }, [user]);

  const fetchTodos = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const response = await todoAPI.getTodos(user.id);
      if (response.success) {
        setTodos(response.todos);
      } else {
        throw new Error(response.message || 'Failed to fetch todos');
      }
    } catch (error) {
      console.error('Error fetching todos:', error);
      toast({
        title: "Error",
        description: "Failed to load your tasks. Please refresh the page.",
        variant: "destructive",
      });
      // Fallback to any localStorage data if available
      const storedTodos = localStorage.getItem(`todos_${user.id}`);
      if (storedTodos) {
        setTodos(JSON.parse(storedTodos));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const addTodo = async (text: string, priority: 'low' | 'medium' | 'high', category?: string) => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const response = await todoAPI.addTodo(user.id, text, priority, category);
      if (response.success) {
        setTodos(prevTodos => [response.todo, ...prevTodos]);
        toast({
          title: "Todo added",
          description: "Your new todo has been added successfully.",
        });
      } else {
        throw new Error(response.message || 'Failed to add todo');
      }
    } catch (error) {
      console.error('Error adding todo:', error);
      toast({
        title: "Error",
        description: "Failed to add the task. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTodo = async (id: string) => {
    if (!user) return;
    
    // Optimistic update
    const todoToToggle = todos.find(todo => todo.id === id);
    if (!todoToToggle) return;
    
    const newCompleted = !todoToToggle.completed;
    
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, completed: newCompleted } : todo
      )
    );
    
    try {
      await todoAPI.toggleTodo(id, user.id, newCompleted);
    } catch (error) {
      console.error('Error toggling todo:', error);
      // Revert the optimistic update
      setTodos(prevTodos =>
        prevTodos.map(todo =>
          todo.id === id ? { ...todo, completed: !newCompleted } : todo
        )
      );
      toast({
        title: "Error",
        description: "Failed to update the task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const deleteTodo = async (id: string) => {
    if (!user) return;
    
    // Optimistic update
    const filteredTodos = todos.filter(todo => todo.id !== id);
    const deletedTodo = todos.find(todo => todo.id === id);
    
    setTodos(filteredTodos);
    
    try {
      await todoAPI.deleteTodo(id, user.id);
      toast({
        title: "Todo deleted",
        description: "Your todo has been deleted.",
      });
    } catch (error) {
      console.error('Error deleting todo:', error);
      // Revert the optimistic update if we still have the deleted todo
      if (deletedTodo) {
        setTodos(prev => [...prev, deletedTodo]);
      }
      toast({
        title: "Error",
        description: "Failed to delete the task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const editTodo = async (id: string, text: string, priority: 'low' | 'medium' | 'high', category?: string) => {
    if (!user) return;
    
    // Optimistic update
    const originalTodos = [...todos];
    
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, text, priority, category } : todo
      )
    );
    
    try {
      await todoAPI.updateTodo(id, user.id, { text, priority, category });
      toast({
        title: "Todo updated",
        description: "Your todo has been updated successfully.",
      });
    } catch (error) {
      console.error('Error updating todo:', error);
      // Revert to original state
      setTodos(originalTodos);
      toast({
        title: "Error",
        description: "Failed to update the task. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Computed values for stats (keep as they were)
  const completedCount = todos.filter(todo => todo.completed).length;
  const pendingCount = todos.length - completedCount;
  
  // Extract unique categories
  const categories = Array.from(new Set(todos.filter(todo => todo.category).map(todo => todo.category as string)));
  
  // Get todos created today
  const today = new Date().toISOString().split('T')[0];
  const todayTodos = todos.filter(todo => 
    new Date(todo.createdAt).toISOString().split('T')[0] === today
  );
  
  // Count high priority todos
  const highPriorityCount = todos.filter(todo => todo.priority === 'high').length;

  return (
    <TodoContext.Provider
      value={{
        todos,
        addTodo,
        toggleTodo,
        deleteTodo,
        editTodo,
        isLoading,
        completedCount,
        pendingCount,
        categories,
        todayTodos,
        highPriorityCount
      }}
    >
      {children}
    </TodoContext.Provider>
  );
};

export const useTodo = () => {
  const context = useContext(TodoContext);
  if (context === undefined) {
    throw new Error('useTodo must be used within a TodoProvider');
  }
  return context;
};
