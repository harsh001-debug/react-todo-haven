
import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';
import { ClipboardList, BarChart2, LogOut } from 'lucide-react';

const AppHeader: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b py-4 mb-6">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">TodoHaven</span>
          </Link>
          
          <div className="flex items-center gap-2">
            {user && (
              <div className="flex items-center mr-6 gap-2 md:gap-6">
                <Link to="/dashboard">
                  <Button variant="ghost" className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4" />
                    <span className="hidden md:inline">Tasks</span>
                  </Button>
                </Link>
                <Link to="/analysis">
                  <Button variant="ghost" className="flex items-center gap-2">
                    <BarChart2 className="h-4 w-4" />
                    <span className="hidden md:inline">Analysis</span>
                  </Button>
                </Link>
              </div>
            )}
            
            {user ? (
              <div className="flex items-center gap-4">
                <div className="hidden md:block text-sm">
                  <span className="text-muted-foreground">Hi, </span>
                  <span className="font-medium">{user.username}</span>
                </div>
                <Button variant="outline" size="sm" onClick={logout} className="flex items-center gap-2">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline">Logout</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
