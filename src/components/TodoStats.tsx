
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTodo } from '@/contexts/TodoContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const TodoStats: React.FC = () => {
  const { todos, completedCount, pendingCount, categories, highPriorityCount } = useTodo();
  
  // Calculate completion percentage
  const completionPercentage = todos.length > 0 
    ? Math.round((completedCount / todos.length) * 100) 
    : 0;
  
  // Prepare data for category chart
  const categoryData = categories.map(category => {
    const totalInCategory = todos.filter(todo => todo.category === category).length;
    const completedInCategory = todos.filter(todo => todo.category === category && todo.completed).length;
    
    return {
      name: category,
      total: totalInCategory,
      completed: completedInCategory
    };
  });
  
  // Prepare data for priority chart
  const priorityData = [
    {
      name: 'High',
      count: todos.filter(todo => todo.priority === 'high').length
    },
    {
      name: 'Medium',
      count: todos.filter(todo => todo.priority === 'medium').length
    },
    {
      name: 'Low',
      count: todos.filter(todo => todo.priority === 'low').length
    }
  ];

  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Overall Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold mb-2">{completionPercentage}%</div>
          <Progress value={completionPercentage} className="h-2" />
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Completed</span>
              <span className="text-xl font-medium">{completedCount}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Pending</span>
              <span className="text-xl font-medium">{pendingCount}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Priority Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priorityData}
                margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#7C3AED" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="md:col-span-2 lg:col-span-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Categories</CardTitle>
        </CardHeader>
        <CardContent>
          {categoryData.length > 0 ? (
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[180px] text-muted-foreground">
              No categories added yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TodoStats;
