import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  X, 
  AlertTriangle, 
  CheckCircle, 
  Info,
  Clock,
  MapPin,
  Users,
  Settings,
  Trash2,
  MarkUnread
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useAuth } from './AuthContext';

interface Alert {
  id: string;
  projectId: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
  isRead: boolean;
  category: 'project' | 'system' | 'resource' | 'deadline';
}

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  unreadCount: number;
  onUnreadCountChange: (count: number) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ 
  isOpen, 
  onClose, 
  unreadCount,
  onUnreadCountChange 
}) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'high'>('all');
  const { accessToken } = useAuth();

  const fetchAlerts = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/alerts`, {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` }
      });
      const data = await response.json();
      setAlerts(data);
      
      // Update unread count
      const unreadCount = data.filter((alert: Alert) => !alert.isRead).length;
      onUnreadCountChange(unreadCount);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (alertId: string) => {
    if (!accessToken) return;
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/alerts/${alertId}/read`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (response.ok) {
        setAlerts(prev => prev.map(alert => 
          alert.id === alertId ? { ...alert, isRead: true } : alert
        ));
        
        // Update unread count
        const newUnreadCount = alerts.filter(alert => 
          alert.id !== alertId && !alert.isRead
        ).length;
        onUnreadCountChange(newUnreadCount);
      }
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  };

  const markAllAsRead = async () => {
    if (!accessToken) return;
    
    const unreadAlerts = alerts.filter(alert => !alert.isRead);
    
    try {
      await Promise.all(
        unreadAlerts.map(alert => 
          fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/alerts/${alert.id}/read`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`
            }
          })
        )
      );
      
      setAlerts(prev => prev.map(alert => ({ ...alert, isRead: true })));
      onUnreadCountChange(0);
    } catch (error) {
      console.error('Error marking all alerts as read:', error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchAlerts();
      // Refresh every 30 seconds when open
      const interval = setInterval(fetchAlerts, 30000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'success': return CheckCircle;
      case 'warning': return AlertTriangle;
      case 'error': return AlertTriangle;
      case 'info': return Info;
      default: return Bell;
    }
  };

  const getAlertColor = (type: string, severity: string) => {
    if (severity === 'high') {
      return type === 'error' || type === 'warning' 
        ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950' 
        : 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950';
    } else if (severity === 'medium') {
      return 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950';
    } else {
      return type === 'success' 
        ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950'
        : 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950';
    }
  };

  const getIconColor = (type: string, severity: string) => {
    if (severity === 'high') {
      return 'text-red-500';
    } else if (severity === 'medium') {
      return 'text-orange-500';
    } else {
      return type === 'success' ? 'text-green-500' : 'text-blue-500';
    }
  };

  const filteredAlerts = alerts.filter(alert => {
    switch (filter) {
      case 'unread': return !alert.isRead;
      case 'high': return alert.severity === 'high';
      default: return true;
    }
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'project': return MapPin;
      case 'resource': return Users;
      case 'deadline': return Clock;
      case 'system': return Settings;
      default: return Bell;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed right-6 top-6 bottom-6 w-96 z-50"
        >
          <Card className="h-full flex flex-col shadow-2xl border-0 bg-white dark:bg-slate-800">
            {/* Header */}
            <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-t-lg">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Bell className="h-5 w-5" />
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                      <Badge className="bg-white text-orange-600 ml-2">
                        {unreadCount}
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription className="text-orange-100">
                    Real-time project alerts and updates
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/20"
                  onClick={onClose}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>

            {/* Filter Controls */}
            <div className="p-4 border-b bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div className="flex space-x-2">
                  <Button
                    variant={filter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('all')}
                  >
                    All ({alerts.length})
                  </Button>
                  <Button
                    variant={filter === 'unread' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('unread')}
                  >
                    Unread ({alerts.filter(a => !a.isRead).length})
                  </Button>
                  <Button
                    variant={filter === 'high' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('high')}
                  >
                    High ({alerts.filter(a => a.severity === 'high').length})
                  </Button>
                </div>
                
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    Mark All Read
                  </Button>
                )}
              </div>
            </div>

            {/* Notifications List */}
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-3">
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-16 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
                      </div>
                    ))}
                  </div>
                ) : filteredAlerts.length === 0 ? (
                  <div className="text-center py-8">
                    <Bell className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600 dark:text-slate-400">
                      {filter === 'unread' ? 'No unread notifications' : 
                       filter === 'high' ? 'No high priority alerts' : 
                       'No notifications'}
                    </p>
                  </div>
                ) : (
                  filteredAlerts.map((alert, index) => {
                    const AlertIcon = getAlertIcon(alert.type);
                    const CategoryIcon = getCategoryIcon(alert.category);
                    
                    return (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 hover:shadow-md ${
                          getAlertColor(alert.type, alert.severity)
                        } ${!alert.isRead ? 'ring-2 ring-blue-200 dark:ring-blue-800' : ''}`}
                        onClick={() => !alert.isRead && markAsRead(alert.id)}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0">
                            <AlertIcon className={`h-5 w-5 ${getIconColor(alert.type, alert.severity)}`} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-medium text-sm truncate">{alert.title}</h4>
                              <div className="flex items-center space-x-2">
                                <CategoryIcon className="h-3 w-3 text-slate-400" />
                                {!alert.isRead && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                )}
                              </div>
                            </div>
                            
                            <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 line-clamp-2">
                              {alert.message}
                            </p>
                            
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-500">
                                {new Date(alert.timestamp).toLocaleString()}
                              </span>
                              
                              <div className="flex items-center space-x-2">
                                <Badge
                                  variant="outline"
                                  className={`text-xs ${
                                    alert.severity === 'high' ? 'border-red-300 text-red-600' :
                                    alert.severity === 'medium' ? 'border-orange-300 text-orange-600' :
                                    'border-green-300 text-green-600'
                                  }`}
                                >
                                  {alert.severity}
                                </Badge>
                                
                                <Badge variant="secondary" className="text-xs capitalize">
                                  {alert.category}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-4 border-t bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Live</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};