
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, User, LogOut, Search } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/hooks/useNotifications';
import Logo from './Logo';
import NavMenu from './NavMenu';
import NotificationCenter from './notifications/NotificationCenter';

const MainHeader: React.FC = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { notifications: rawNotifications, markAsRead, markAllAsRead } = useNotifications();
  
  // Converter notificações para o formato esperado pelo NotificationCenter
  const notifications = rawNotifications.map(notif => ({
    id: notif.id,
    proposalId: notif.proposal_id || '',
    message: notif.message,
    type: notif.type as 'review_request' | 'approval' | 'rejection',
    timestamp: notif.created_at,
    read: notif.read,
  }));
  
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleMarkAsRead = (id: string) => {
    markAsRead(id);
  };

  const handleClearAll = () => {
    markAllAsRead();
  };
  
  const initials = user?.name
    ? user.name
        .split(' ')
        .map(part => part[0])
        .slice(0, 2)
        .join('')
    : 'U';

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center py-3 md:py-4 md:space-x-10">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/dashboard">
              <Logo />
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMobileMenu}
            >
              {mobileMenuOpen ? 
                <X className="h-6 w-6" /> : 
                <Menu className="h-6 w-6" />
              }
            </Button>
          </div>

          {/* Desktop menu */}
          <div className="hidden md:flex flex-1 items-center justify-between">
            <NavMenu />

            {/* Search bar */}
            <div className="max-w-xs w-full mx-4 relative hidden lg:block">
              <Input 
                type="text" 
                placeholder="Pesquisar..." 
                className="pl-9"
              />
              <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            </div>

            {/* Notifications and User menu */}
            <div className="flex items-center space-x-2">
              <NotificationCenter
                notifications={notifications}
                onMarkAsRead={handleMarkAsRead}
                onClearAll={handleClearAll}
              />
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar>
                      <AvatarImage src={user?.avatar} alt={user?.name || 'User'} />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="w-full flex items-center cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      <span>Perfil</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-red-600 cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sair</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-50">
            <NavMenu mobile />
            
            {/* Mobile search */}
            <div className="relative mt-3 px-2">
              <Input 
                type="text" 
                placeholder="Pesquisar..." 
                className="pl-9"
              />
              <Search className="h-4 w-4 absolute left-5 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            </div>
            
            {/* Mobile user info */}
            <div className="mt-3 px-2 py-3 border-t border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Avatar>
                    <AvatarImage src={user?.avatar} alt={user?.name || 'User'} />
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium">{user?.name}</div>
                  <div className="text-sm text-gray-500">{user?.email}</div>
                </div>
              </div>
              <div className="mt-3 space-y-1">
                <Link 
                  to="/profile" 
                  className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-100"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Perfil
                </Link>
                <button 
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-gray-100"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                >
                  Sair
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default MainHeader;
