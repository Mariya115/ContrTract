import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Home, 
  FolderOpen, 
  FileText, 
  Settings, 
  LogOut, 
  Sun, 
  Moon,
  Bell,
  User,
  Building2,
  MapPin
} from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from './ThemeProvider';
import { useAuth } from './AuthContext';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { NotificationCenter } from './NotificationCenter';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  unreadAlerts?: number;
}

export const Navigation: React.FC<NavigationProps> = ({ 
  currentPage, 
  onNavigate,
  unreadAlerts = 0 
}) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(unreadAlerts);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'projects', label: 'Projects', icon: FolderOpen },
    { id: 'gps-tracking', label: 'GPS Tracking', icon: MapPin },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <motion.nav
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-r border-slate-200 dark:border-slate-700 shadow-lg z-40"
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center space-x-3"
          >
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ConstrTrack
              </h1>
              <p className="text-xs text-muted-foreground">Ministry of Power</p>
            </div>
          </motion.div>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center space-x-3"
          >
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{user?.name || 'Guest'}</p>
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={user?.role === 'admin' ? 'default' : user?.role === 'manager' ? 'secondary' : 'outline'}
                  className="text-xs capitalize"
                >
                  {user?.role || 'viewer'}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="relative p-1 h-8 w-8"
                  onClick={() => setNotificationOpen(true)}
                >
                  <Bell className="h-4 w-4 text-orange-500" />
                  {alertCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center"
                    >
                      {alertCount > 9 ? '9+' : alertCount}
                    </motion.span>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Menu Items */}
        <div className="flex-1 py-4">
          {menuItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * (index + 3) }}
            >
              <Button
                variant={currentPage === item.id ? "secondary" : "ghost"}
                className={`w-full justify-start px-6 py-3 mb-1 transition-all duration-200 ${
                  currentPage === item.id 
                    ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-r-4 border-blue-500 dark:from-blue-500/20 dark:to-purple-500/20' 
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                onClick={() => onNavigate(item.id)}
              >
                <item.icon className={`h-5 w-5 mr-3 ${
                  currentPage === item.id 
                    ? 'text-blue-600 dark:text-blue-400' 
                    : 'text-slate-600 dark:text-slate-400'
                }`} />
                <span className={
                  currentPage === item.id 
                    ? 'text-blue-600 dark:text-blue-400 font-medium' 
                    : 'text-slate-700 dark:text-slate-300'
                }>
                  {item.label}
                </span>
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
          {/* Theme Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={toggleTheme}
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4 mr-3" />
              ) : (
                <Sun className="h-4 w-4 mr-3" />
              )}
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </Button>
          </motion.div>

          {/* Logout */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Button
              variant="outline"
              className="w-full justify-start hover:bg-red-50 hover:border-red-200 hover:text-red-600 dark:hover:bg-red-950 dark:hover:border-red-800"
              onClick={logout}
            >
              <LogOut className="h-4 w-4 mr-3" />
              Logout
            </Button>
          </motion.div>
        </div>
      </div>
      
      {/* Notification Center */}
      <NotificationCenter
        isOpen={notificationOpen}
        onClose={() => setNotificationOpen(false)}
        unreadCount={alertCount}
        onUnreadCountChange={setAlertCount}
      />
    </motion.nav>
  );
};