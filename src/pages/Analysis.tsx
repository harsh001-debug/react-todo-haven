
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import AppHeader from '@/components/AppHeader';
import TodoStats from '@/components/TodoStats';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTodo } from '@/contexts/TodoContext';

const Analysis: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { todos, completedCount, pendingCount, categories, highPriorityCount } = useTodo();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  // Get today's date
  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Count completed tasks today
  const todayString = today.toISOString().split('T')[0];
  const completedToday = todos.filter(
    todo => todo.completed && new Date(todo.createdAt).toISOString().split('T')[0] === todayString
  ).length;

  // Find most common category
  const categoryCounts = categories.map(category => {
    return {
      name: category,
      count: todos.filter(todo => todo.category === category).length
    };
  }).sort((a, b) => b.count - a.count);
  
  const mostCommonCategory = categoryCounts.length > 0 ? categoryCounts[0].name : "None";

  return (
    <div className="min-h-screen bg-secondary/50">
      <AppHeader />
      <main className="container mx-auto px-4 pb-12">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Task Analysis</h1>
          <p className="text-muted-foreground mb-6">{formattedDate}</p>
          
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Tasks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{todos.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Completed Today
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedToday}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  High Priority Tasks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{highPriorityCount}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Most Common Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{mostCommonCategory}</div>
              </CardContent>
            </Card>
          </div>
          
          <TodoStats />
          
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Task Insights</CardTitle>
                <CardDescription>Key observations about your task management patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2 bg-primary/10 text-primary p-1 rounded-full">•</span>
                    <span>
                      {completedCount > pendingCount 
                        ? "You're doing great! You've completed more tasks than you have pending." 
                        : "You have more pending tasks than completed ones. Consider prioritizing your list."}
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 bg-primary/10 text-primary p-1 rounded-full">•</span>
                    <span>
                      {highPriorityCount > todos.length / 3 
                        ? "You have many high priority tasks. Consider reevaluating your priorities." 
                        : "You have a healthy balance of task priorities."}
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 bg-primary/10 text-primary p-1 rounded-full">•</span>
                    <span>
                      {categories.length > 0 
                        ? `You're organizing tasks into ${categories.length} categories, which helps with organization.` 
                        : "Try categorizing your tasks to better organize your work."}
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analysis;
