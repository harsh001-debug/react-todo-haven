
import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';
import { ClipboardList, BarChart2, LogOut, Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const AppHeader: React.FC = () => {
  const { user, logout } = useAuth();

  const MobileMenu = () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[240px] sm:w-[300px]">
        <div className="flex flex-col gap-4 py-4">
          <div className="flex items-center gap-2 px-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            <span className="font-bold text-lg">TodoHaven</span>
          </div>
          
          {user && (
            <div className="flex flex-col gap-2 px-2">
              <Link to="/dashboard" className="w-full">
                <Button variant="ghost" className="w-full justify-start" onClick={() => document.body.click()}>
                  <ClipboardList className="h-4 w-4 mr-2" />
                  Tasks
                </Button>
              </Link>
              <Link to="/analysis" className="w-full">
                <Button variant="ghost" className="w-full justify-start" onClick={() => document.body.click()}>
                  <BarChart2 className="h-4 w-4 mr-2" />
                  Analysis
                </Button>
              </Link>
              <Button variant="outline" onClick={() => { logout(); document.body.click(); }} className="w-full justify-start mt-4">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          )}
          
          {!user && (
            <div className="flex flex-col gap-2 px-2 mt-4">
              <Link to="/login" className="w-full" onClick={() => document.body.click()}>
                <Button variant="outline" className="w-full">Login</Button>
              </Link>
              <Link to="/signup" className="w-full" onClick={() => document.body.click()}>
                <Button className="w-full">Sign Up</Button>
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );

  return (
    <header className="bg-white border-b py-3 md:py-4 mb-4 md:mb-6">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            <span className="font-bold text-lg md:text-xl">TodoHaven</span>
          </Link>
          
          <div className="flex items-center gap-2">
            <MobileMenu />
            
            {user && (
              <div className="hidden md:flex items-center mr-6 gap-2 md:gap-6">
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
              <div className="hidden md:flex items-center gap-4">
                <div className="hidden md:block text-sm">
                  <span className="text-muted-foreground">Hi, </span>
                  <span className="font-medium">{user.username}</span>
                </div>
                <Button variant="outline" size="sm" onClick={logout} className="hidden md:flex items-center gap-2">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline">Logout</span>
                </Button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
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
