import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Users, 
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Settings,
  Video,
  FileText,
  Bell,
  Activity,
  Zap,
  Truck,
  HardHat
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useAuth } from './AuthContext';
import { AIVideoPlayer } from './AIVideoPlayer';

interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  completion: number;
  status: string;
  location: { lat: number; lng: number };
  manager: string;
  delays: number;
  priority: string;
  tasks: Task[];
  resources: Resource[];
  alerts: Alert[];
}

interface Task {
  id: string;
  projectId: string;
  name: string;
  assignedTo: string;
  progress: number;
  deadline: string;
  status: string;
  priority: string;
}

interface Resource {
  id: string;
  projectId: string;
  type: string;
  name: string;
  allocated: number;
  available: number;
  utilization: number;
}

interface Alert {
  id: string;
  projectId: string;
  type: string;
  title: string;
  message: string;
  timestamp: string;
  severity: string;
  isRead: boolean;
}

interface ProjectDetailPageProps {
  projectId: string;
  onBack: () => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({ projectId, onBack }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [draggedResource, setDraggedResource] = useState<Resource | null>(null);
  const { user, accessToken } = useAuth();

  const fetchProjectDetails = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/projects/${projectId}`, {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` }
      });
      const data = await response.json();
      setProject(data);
    } catch (error) {
      console.error('Error fetching project details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [projectId]);

  const updateTaskProgress = async (taskId: string, progress: number, status: string) => {
    if (!accessToken) return;
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/tasks/${taskId}/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ progress, status })
      });

      if (response.ok) {
        // Refresh project data
        fetchProjectDetails();
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const reallocateResource = async (resourceId: string, newAllocation: number) => {
    if (!accessToken) return;
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/resources/allocate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ resourceId, newAllocation })
      });

      if (response.ok) {
        // Refresh project data
        fetchProjectDetails();
      }
    } catch (error) {
      console.error('Error reallocating resource:', error);
    }
  };

  const handleDragStart = (resource: Resource) => {
    setDraggedResource(resource);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetTaskId: string) => {
    e.preventDefault();
    if (draggedResource) {
      // In a real implementation, this would update the resource allocation
      console.log(`Allocating ${draggedResource.name} to task ${targetTaskId}`);
      setDraggedResource(null);
    }
  };

  if (loading || !project) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
          <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 dark:text-green-400';
      case 'in-progress': return 'text-blue-600 dark:text-blue-400';
      case 'delayed': return 'text-red-600 dark:text-red-400';
      default: return 'text-slate-600 dark:text-slate-400';
    }
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'machinery': return Truck;
      case 'workers': return HardHat;
      case 'materials': return Activity;
      default: return Zap;
    }
  };

  const budgetData = [
    { name: 'Spent', value: project.spent, color: '#3b82f6' },
    { name: 'Remaining', value: project.budget - project.spent, color: '#e5e7eb' }
  ];

  const timelineData = project.tasks.map((task, index) => ({
    task: task.name.split(' ')[0],
    progress: task.progress,
    target: 85 + Math.random() * 15
  }));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center space-x-4"
      >
        <Button
          variant="outline"
          size="icon"
          onClick={onBack}
          className="hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {project.name}
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">{project.description}</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={project.delays > 0 ? "destructive" : "default"}>
            {project.delays > 0 ? `${project.delays}d delayed` : 'On track'}
          </Badge>
          <Badge variant="outline" className="capitalize">{project.priority} Priority</Badge>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Completion</p>
                  <p className="text-2xl font-bold">{project.completion}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
              <Progress value={project.completion} className="mt-2" />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Budget Spent</p>
                  <p className="text-2xl font-bold">₹{(project.spent / 1e9).toFixed(1)}B</p>
                  <p className="text-xs text-slate-500">of ₹{(project.budget / 1e9).toFixed(1)}B</p>
                </div>
                <DollarSign className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Active Tasks</p>
                  <p className="text-2xl font-bold">{project.tasks.filter(t => t.status === 'in-progress').length}</p>
                  <p className="text-xs text-slate-500">of {project.tasks.length} total</p>
                </div>
                <CheckCircle className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Project Manager</p>
                  <p className="font-medium">{project.manager}</p>
                  <div className="flex items-center space-x-1 text-xs text-slate-500 mt-1">
                    <MapPin className="h-3 w-3" />
                    <span>On-site</span>
                  </div>
                </div>
                <Users className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks & Timeline</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="alerts">Alerts & Updates</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Budget Chart */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5 text-blue-500" />
                    <span>Budget Utilization</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-48 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={budgetData}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          startAngle={90}
                          endAngle={450}
                        >
                          {budgetData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => [`₹${(value / 1e9).toFixed(1)}B`, 'Amount']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="text-center mt-4">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {((project.spent / project.budget) * 100).toFixed(1)}% of budget utilized
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline Progress */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Calendar className="h-5 w-5 text-green-500" />
                    <span>Timeline Progress</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={timelineData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="task" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="progress" fill="#10b981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="target" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Project Timeline */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Project Timeline</CardTitle>
                <CardDescription>Key milestones and deadlines</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium">Project Start</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {new Date(project.startDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary">Started</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium">Current Phase</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {project.completion < 25 ? 'Planning & Setup' :
                           project.completion < 50 ? 'Foundation Work' :
                           project.completion < 75 ? 'Main Construction' : 'Finishing'}
                        </p>
                      </div>
                    </div>
                    <Badge>In Progress</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="font-medium">Expected Completion</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {new Date(project.endDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">Upcoming</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* AI Generated Video Updates */}
            <AIVideoPlayer projectId={projectId} />
          </TabsContent>

          {/* Tasks Tab */}
          <TabsContent value="tasks" className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Project Tasks</CardTitle>
                <CardDescription>
                  Track progress and manage task assignments
                  {user?.role === 'admin' || user?.role === 'manager' ? ' (Drag resources to tasks to reallocate)' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Task Name</TableHead>
                        <TableHead>Assigned To</TableHead>
                        <TableHead>Progress</TableHead>
                        <TableHead>Deadline</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        {(user?.role === 'admin' || user?.role === 'manager') && <TableHead>Actions</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.tasks.map((task, index) => (
                        <motion.tr
                          key={task.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800"
                          onDragOver={handleDragOver}
                          onDrop={(e) => handleDrop(e, task.id)}
                        >
                          <TableCell className="font-medium">{task.name}</TableCell>
                          <TableCell>{task.assignedTo}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span>Progress</span>
                                <span>{task.progress}%</span>
                              </div>
                              <Progress value={task.progress} className="h-2 w-20" />
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {new Date(task.deadline).toLocaleDateString()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getTaskStatusColor(task.status)}>
                              {task.status.replace('-', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className={`capitalize ${
                              task.priority === 'high' ? 'text-red-600 dark:text-red-400' :
                              task.priority === 'medium' ? 'text-orange-600 dark:text-orange-400' :
                              'text-green-600 dark:text-green-400'
                            }`}>
                              {task.priority}
                            </span>
                          </TableCell>
                          {(user?.role === 'admin' || user?.role === 'manager') && (
                            <TableCell>
                              <div className="flex space-x-2">
                                <Input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={task.progress}
                                  onChange={(e) => updateTaskProgress(task.id, parseInt(e.target.value), task.status)}
                                  className="w-16 h-8 text-xs"
                                />
                                <Select
                                  value={task.status}
                                  onValueChange={(status) => updateTaskProgress(task.id, task.progress, status)}
                                >
                                  <SelectTrigger className="w-32 h-8 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="in-progress">In Progress</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="delayed">Delayed</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </TableCell>
                          )}
                        </motion.tr>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Resource Allocation</CardTitle>
                <CardDescription>
                  Manage and allocate resources across the project
                  {user?.role === 'admin' || user?.role === 'manager' ? ' (Drag to reassign)' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {project.resources.map((resource, index) => {
                    const Icon = getResourceIcon(resource.type);
                    return (
                      <motion.div
                        key={resource.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        draggable={user?.role === 'admin' || user?.role === 'manager'}
                        onDragStart={() => handleDragStart(resource)}
                        className={`p-4 rounded-lg border ${
                          user?.role === 'admin' || user?.role === 'manager' 
                            ? 'cursor-move hover:shadow-md' 
                            : ''
                        } ${
                          resource.type === 'machinery' ? 'bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800' :
                          resource.type === 'workers' ? 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800' :
                          'bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <Icon className={`h-5 w-5 ${
                              resource.type === 'machinery' ? 'text-blue-600 dark:text-blue-400' :
                              resource.type === 'workers' ? 'text-green-600 dark:text-green-400' :
                              'text-purple-600 dark:text-purple-400'
                            }`} />
                            <span className="font-medium">{resource.name}</span>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {resource.type}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Allocated</span>
                            <span>{resource.allocated} / {resource.available}</span>
                          </div>
                          <Progress value={(resource.allocated / resource.available) * 100} className="h-2" />
                          <div className="flex justify-between text-sm">
                            <span>Utilization</span>
                            <span className={`font-medium ${
                              resource.utilization > 90 ? 'text-red-600 dark:text-red-400' :
                              resource.utilization > 70 ? 'text-orange-600 dark:text-orange-400' :
                              'text-green-600 dark:text-green-400'
                            }`}>
                              {resource.utilization}%
                            </span>
                          </div>
                        </div>

                        {(user?.role === 'admin' || user?.role === 'manager') && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="flex items-center space-x-2">
                              <Input
                                type="number"
                                min="0"
                                max={resource.available}
                                value={resource.allocated}
                                onChange={(e) => reallocateResource(resource.id, parseInt(e.target.value))}
                                className="flex-1 h-8 text-xs"
                              />
                              <Button size="sm" variant="outline" className="h-8 text-xs">
                                Update
                              </Button>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Alerts Tab */}
          <TabsContent value="alerts" className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bell className="h-5 w-5 text-orange-500" />
                  <span>Project Alerts</span>
                </CardTitle>
                <CardDescription>Important notifications and updates for this project</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {project.alerts.map((alert, index) => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Alert className={`${
                        alert.severity === 'high' 
                          ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950' 
                          : alert.severity === 'medium'
                          ? 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950'
                          : 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950'
                      }`}>
                        <div className="flex items-start space-x-3">
                          {alert.type === 'warning' ? (
                            <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5" />
                          ) : alert.type === 'error' ? (
                            <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                          ) : (
                            <Bell className="h-5 w-5 text-blue-500 mt-0.5" />
                          )}
                          <div className="flex-1">
                            <h4 className="font-medium mb-1">{alert.title}</h4>
                            <AlertDescription className="text-sm">
                              {alert.message}
                            </AlertDescription>
                            <p className="text-xs text-slate-500 mt-2">
                              {new Date(alert.timestamp).toLocaleString()}
                            </p>
                          </div>
                          <Badge variant={alert.isRead ? "secondary" : "default"} className="text-xs">
                            {alert.isRead ? 'Read' : 'New'}
                          </Badge>
                        </div>
                      </Alert>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
};