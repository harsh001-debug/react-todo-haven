
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from './AuthContext';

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
  
  // Load todos from localStorage on initial load
  useEffect(() => {
    if (user) {
      const storedTodos = localStorage.getItem(`todos_${user.id}`);
      if (storedTodos) {
        setTodos(JSON.parse(storedTodos));
      } else {
        // Set some sample todos for first-time users
        const sampleTodos = [
          {
            id: '1',
            text: 'Complete project proposal',
            completed: false,
            createdAt: new Date().toISOString(),
            priority: 'high' as const,
            category: 'Work'
          },
          {
            id: '2',
            text: 'Buy groceries',
            completed: true,
            createdAt: new Date().toISOString(),
            priority: 'medium' as const,
            category: 'Personal'
          },
          {
            id: '3',
            text: 'Go for a run',
            completed: false,
            createdAt: new Date().toISOString(),
            priority: 'low' as const,
            category: 'Health'
          }
        ];
        setTodos(sampleTodos);
        localStorage.setItem(`todos_${user.id}`, JSON.stringify(sampleTodos));
      }
    }
  }, [user]);

  // Save todos to localStorage whenever todos change
  useEffect(() => {
    if (user && todos.length > 0) {
      localStorage.setItem(`todos_${user.id}`, JSON.stringify(todos));
    }
  }, [todos, user]);

  const addTodo = (text: string, priority: 'low' | 'medium' | 'high', category?: string) => {
    const newTodo: Todo = {
      id: Date.now().toString(),
      text,
      completed: false,
      createdAt: new Date().toISOString(),
      priority,
      category
    };
    
    setTodos(prevTodos => [newTodo, ...prevTodos]);
    toast({
      title: "Todo added",
      description: "Your new todo has been added successfully.",
    });
  };

  const toggleTodo = (id: string) => {
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
    toast({
      title: "Todo deleted",
      description: "Your todo has been deleted.",
    });
  };

  const editTodo = (id: string, text: string, priority: 'low' | 'medium' | 'high', category?: string) => {
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, text, priority, category } : todo
      )
    );
    toast({
      title: "Todo updated",
      description: "Your todo has been updated successfully.",
    });
  };

  // Computed values for stats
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
