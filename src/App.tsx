import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeProvider } from './components/ThemeProvider';
import { AuthProvider, useAuth } from './components/AuthContext';
import { Navigation } from './components/Navigation';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { ProjectsPage } from './components/ProjectsPage';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { ReportsPage } from './components/ReportsPage';
import { GPSTracker } from './components/GPSTracker';
import { ChatBot } from './components/ChatBot';
import { Toaster } from './components/ui/sonner';
import { projectId, publicAnonKey } from './utils/supabase/info';

interface AppContentProps {}

const AppContent: React.FC<AppContentProps> = () => {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [unreadAlerts, setUnreadAlerts] = useState(0);

  // Fetch unread alerts count
  const fetchUnreadAlerts = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/alerts`, {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` }
      });
      const alerts = await response.json();
      const unreadCount = alerts.filter((alert: any) => !alert.isRead).length;
      setUnreadAlerts(unreadCount);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchUnreadAlerts();
      // Set up interval to check for new alerts every minute
      const interval = setInterval(fetchUnreadAlerts, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleNavigation = (page: string) => {
    setCurrentPage(page);
    setSelectedProjectId(null); // Reset project selection when navigating
  };

  const handleProjectSelect = (projectId: string) => {
    setSelectedProjectId(projectId);
    setCurrentPage('project-detail');
  };

  const handleBackToProjects = () => {
    setSelectedProjectId(null);
    setCurrentPage('projects');
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <motion.div
          className="flex flex-col items-center space-y-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center"
          >
            <h2 className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              ConstrTrack
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Loading your dashboard...
            </p>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // Show login page if user is not authenticated
  if (!user) {
    return <LoginPage />;
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'projects':
        return <ProjectsPage onProjectSelect={handleProjectSelect} />;
      case 'project-detail':
        return selectedProjectId ? (
          <ProjectDetailPage 
            projectId={selectedProjectId} 
            onBack={handleBackToProjects}
          />
        ) : (
          <ProjectsPage onProjectSelect={handleProjectSelect} />
        );
      case 'reports':
        return <ReportsPage />;
      case 'gps-tracking':
        return (
          <div className="p-6">
            <GPSTracker onLocationSelect={(location) => console.log('Selected location:', location)} />
          </div>
        );
      case 'settings':
        return (
          <div className="p-6 space-y-6 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Settings
              </h1>
              <p className="text-slate-600 dark:text-slate-400 mt-1">
                Configure your dashboard preferences
              </p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <div className="p-6 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                <h3 className="font-semibold mb-2">Account Information</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-slate-500">Name:</span> {user.name}</p>
                  <p><span className="text-slate-500">Email:</span> {user.email}</p>
                  <p><span className="text-slate-500">Role:</span> {user.role}</p>
                </div>
              </div>
              
              <div className="p-6 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                <h3 className="font-semibold mb-2">Dashboard Features</h3>
                <div className="space-y-2 text-sm">
                  <p>✅ Real-time project monitoring</p>
                  <p>✅ Multilingual chatbot support</p>
                  <p>✅ Advanced analytics and reporting</p>
                  <p>✅ Drag-and-drop resource management</p>
                </div>
              </div>
            </motion.div>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      {/* Navigation Sidebar */}
      <Navigation 
        currentPage={currentPage} 
        onNavigate={handleNavigation}
        unreadAlerts={unreadAlerts}
      />
      
      {/* Main Content */}
      <div className="ml-64 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage + (selectedProjectId || '')}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="min-h-screen"
          >
            {renderCurrentPage()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Multilingual Chatbot */}
      <ChatBot />

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        expand={true}
        richColors
        closeButton
      />

      {/* Real-time connection indicator */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1 }}
        className="fixed bottom-6 left-6 z-40"
      >
        <div className="flex items-center space-x-2 px-3 py-2 bg-green-100 dark:bg-green-900 border border-green-200 dark:border-green-800 rounded-full text-xs">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-700 dark:text-green-300 font-medium">Live</span>
        </div>
      </motion.div>
    </div>
  );
};

// Main App component wrapped with providers
const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;