
import React, { useState, useMemo } from 'react';
import TodoItem from './TodoItem';
import TodoFilter from './TodoFilter';
import { useTodo } from '@/contexts/TodoContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const TodoList: React.FC = () => {
  const { todos } = useTodo();
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all-categories');
  const [priorityFilter, setPriorityFilter] = useState('all-priorities');

  const filteredTodos = useMemo(() => {
    return todos
      .filter(todo => {
        if (filter === 'active') return !todo.completed;
        if (filter === 'completed') return todo.completed;
        return true;
      })
      .filter(todo => 
        todo.text.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter(todo => 
        categoryFilter === 'all-categories' || todo.category === categoryFilter
      )
      .filter(todo => 
        priorityFilter === 'all-priorities' || todo.priority === priorityFilter
      );
  }, [todos, filter, searchTerm, categoryFilter, priorityFilter]);

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg sm:text-xl">Your Tasks</CardTitle>
        <CardDescription>
          Manage your tasks efficiently. {filteredTodos.length} task{filteredTodos.length !== 1 ? 's' : ''} displayed.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-3 sm:px-6">
        <TodoFilter
          filter={filter}
          setFilter={setFilter}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
        />
        
        {filteredTodos.length > 0 ? (
          <div className="space-y-1">
            {filteredTodos.map(todo => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 sm:py-10 text-muted-foreground">
            {searchTerm || categoryFilter !== 'all-categories' || priorityFilter !== 'all-priorities' ? 
              "No tasks match your filters." : 
              filter === 'completed' ? 
                "You haven't completed any tasks yet." : 
                filter === 'active' ? 
                  "You have no pending tasks. Add a new one!" : 
                  "Your task list is empty. Add a task to get started!"}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TodoList;
