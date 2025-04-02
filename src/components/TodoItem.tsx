
import React, { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTodo, Todo } from '@/contexts/TodoContext';
import { Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TodoItemProps {
  todo: Todo;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo }) => {
  const { toggleTodo, deleteTodo, editTodo } = useTodo();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editedText, setEditedText] = useState(todo.text);
  const [editedPriority, setEditedPriority] = useState<'low' | 'medium' | 'high'>(todo.priority);
  const [editedCategory, setEditedCategory] = useState(todo.category || '');

  const handleEdit = () => {
    editTodo(todo.id, editedText, editedPriority, editedCategory || undefined);
    setIsEditOpen(false);
  };

  const handlePriorityChange = (value: string) => {
    setEditedPriority(value as 'low' | 'medium' | 'high');
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-500';
      case 'medium':
        return 'text-orange-500';
      case 'low':
        return 'text-green-500';
      default:
        return '';
    }
  };

  return (
    <div className={cn('todo-item', todo.completed && 'completed')}>
      <div className="flex items-center gap-3">
        <Checkbox 
          checked={todo.completed} 
          onCheckedChange={() => toggleTodo(todo.id)}
          className="h-5 w-5"
        />
        <div className="flex flex-col">
          <span className={cn("text-sm font-medium", todo.completed && "line-through text-muted-foreground")}>
            {todo.text}
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className={cn("text-xs", getPriorityColor(todo.priority))}>
              {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}
            </span>
            {todo.category && (
              <span className="text-xs bg-secondary px-2 py-0.5 rounded-full">
                {todo.category}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Pencil className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Todo</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="text">Task</Label>
                <Input 
                  id="text" 
                  value={editedText} 
                  onChange={(e) => setEditedText(e.target.value)} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="priority">Priority</Label>
                <Select 
                  value={editedPriority} 
                  onValueChange={handlePriorityChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category">Category (optional)</Label>
                <Input 
                  id="category" 
                  value={editedCategory} 
                  onChange={(e) => setEditedCategory(e.target.value)} 
                  placeholder="e.g., Work, Personal, etc."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
              <Button onClick={handleEdit}>Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => deleteTodo(todo.id)}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
    </div>
  );
};

export default TodoItem;
