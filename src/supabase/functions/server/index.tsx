import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') || '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Auth middleware for protected routes
const authMiddleware = async (c: any, next: any) => {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return c.json({ error: 'Authorization token required' }, 401);
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (!user || error) {
    return c.json({ error: 'Invalid authorization token' }, 401);
  }
  
  c.set('user', user);
  await next();
};

// Health check endpoint
app.get("/make-server-cea9412a/health", (c) => {
  return c.json({ status: "ok" });
});

// Authentication endpoints
app.post("/make-server-cea9412a/auth/signup", async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });
    
    if (error) {
      console.log('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }
    
    return c.json({ user: data.user });
  } catch (error) {
    console.log('Signup error:', error);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

// Initialize sample data on startup
const initializeSampleData = async () => {
  try {
    // Check if data already exists
    const existingData = await kv.get('projects_initialized');
    if (existingData) {
      console.log('Sample data already initialized');
      return;
    }

    // Initialize sample projects with GPS tracking and video data
    const sampleProjects = [
      {
        id: 'proj-001',
        name: 'Highway Expansion Project',
        description: 'National Highway 48 expansion from Mumbai to Pune',
        startDate: '2024-01-15',
        endDate: '2025-12-31',
        budget: 15000000000,
        spent: 9750000000,
        completion: 65,
        status: 'active',
        location: { lat: 18.5204, lng: 73.8567, address: 'Mumbai-Pune Highway, Maharashtra' },
        manager: 'Rajesh Kumar',
        delays: 5,
        priority: 'high',
        gpsTracking: {
          isActive: true,
          lastUpdate: new Date().toISOString(),
          workerCount: 150,
          vehicleCount: 25,
          equipmentActive: 18
        },
        videos: {
          latest: {
            id: 'vid-001',
            title: 'Construction Progress - Highway Expansion',
            thumbnail: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=800&h=450&fit=crop',
            duration: '2:45',
            generated: new Date(Date.now() - 86400000).toISOString(),
            type: 'progress_update'
          },
          aiGenerated: true,
          status: 'working'
        }
      },
      {
        id: 'proj-002',
        name: 'Smart Grid Implementation',
        description: 'Implementation of smart grid infrastructure across Maharashtra',
        startDate: '2024-03-01',
        endDate: '2026-06-30',
        budget: 8500000000,
        spent: 3825000000,
        completion: 45,
        status: 'active',
        location: { lat: 19.0760, lng: 72.8777, address: 'Mumbai Metropolitan Area, Maharashtra' },
        manager: 'Priya Sharma',
        delays: 0,
        priority: 'medium',
        gpsTracking: {
          isActive: true,
          lastUpdate: new Date().toISOString(),
          workerCount: 85,
          vehicleCount: 12,
          equipmentActive: 15
        },
        videos: {
          latest: {
            id: 'vid-002',
            title: 'Smart Grid Installation Progress',
            thumbnail: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800&h=450&fit=crop',
            duration: '3:20',
            generated: new Date(Date.now() - 172800000).toISOString(),
            type: 'technical_update'
          },
          aiGenerated: true,
          status: 'working'
        }
      },
      {
        id: 'proj-003',
        name: 'Solar Power Plant Setup',
        description: '500MW Solar Power Plant in Rajasthan',
        startDate: '2024-02-10',
        endDate: '2025-08-15',
        budget: 12000000000,
        spent: 10800000000,
        completion: 90,
        status: 'active',
        location: { lat: 27.0238, lng: 74.2179, address: 'Jaisalmer, Rajasthan' },
        manager: 'Amit Patel',
        delays: 0,
        priority: 'high',
        gpsTracking: {
          isActive: true,
          lastUpdate: new Date().toISOString(),
          workerCount: 200,
          vehicleCount: 35,
          equipmentActive: 45
        },
        videos: {
          latest: {
            id: 'vid-003',
            title: 'Solar Panel Installation - Aerial View',
            thumbnail: 'https://images.unsplash.com/photo-1508514350896-06c5d4fce339?w=800&h=450&fit=crop',
            duration: '4:15',
            generated: new Date(Date.now() - 43200000).toISOString(),
            type: 'aerial_progress'
          },
          aiGenerated: true,
          status: 'working'
        }
      },
      {
        id: 'proj-004',
        name: 'Metro Rail Extension',
        description: 'Delhi Metro Blue Line extension project',
        startDate: '2023-06-01',
        endDate: '2024-12-31',
        budget: 5500000000,
        spent: 5225000000,
        completion: 95,
        status: 'active',
        location: { lat: 28.7041, lng: 77.1025, address: 'New Delhi, Delhi' },
        manager: 'Deepika Singh',
        delays: 2,
        priority: 'medium',
        gpsTracking: {
          isActive: true,
          lastUpdate: new Date().toISOString(),
          workerCount: 120,
          vehicleCount: 18,
          equipmentActive: 22
        },
        videos: {
          latest: {
            id: 'vid-004',
            title: 'Metro Tunnel Construction - Underground View',
            thumbnail: 'https://images.unsplash.com/photo-1564410349102-9e4aeeb26ade?w=800&h=450&fit=crop',
            duration: '3:45',
            generated: new Date(Date.now() - 259200000).toISOString(),
            type: 'underground_progress'
          },
          aiGenerated: true,
          status: 'delayed'
        }
      },
      {
        id: 'proj-005',
        name: 'Wind Farm Development',
        description: 'Offshore wind farm development in Gujarat',
        startDate: '2024-04-01',
        endDate: '2025-10-30',
        budget: 9800000000,
        spent: 2940000000,
        completion: 30,
        status: 'active',
        location: { lat: 22.2587, lng: 70.1359, address: 'Kutch Coast, Gujarat' },
        manager: 'Vikram Patel',
        delays: 0,
        priority: 'high',
        gpsTracking: {
          isActive: true,
          lastUpdate: new Date().toISOString(),
          workerCount: 95,
          vehicleCount: 20,
          equipmentActive: 12
        },
        videos: {
          latest: {
            id: 'vid-005',
            title: 'Offshore Wind Turbine Installation',
            thumbnail: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800&h=450&fit=crop',
            duration: '5:30',
            generated: new Date(Date.now() - 86400000).toISOString(),
            type: 'marine_construction'
          },
          aiGenerated: true,
          status: 'working'
        }
      }
    ];

    // Initialize sample tasks
    const sampleTasks = [
      // Highway Expansion Project tasks
      {
        id: 'task-001',
        projectId: 'proj-001',
        name: 'Land Acquisition',
        assignedTo: 'Legal Team A',
        progress: 100,
        deadline: '2024-03-15',
        status: 'completed',
        priority: 'high'
      },
      {
        id: 'task-002',
        projectId: 'proj-001',
        name: 'Environmental Clearance',
        assignedTo: 'Environmental Team',
        progress: 100,
        deadline: '2024-04-30',
        status: 'completed',
        priority: 'high'
      },
      {
        id: 'task-003',
        projectId: 'proj-001',
        name: 'Foundation Work',
        assignedTo: 'Construction Team B',
        progress: 80,
        deadline: '2024-08-15',
        status: 'delayed',
        priority: 'high'
      },
      {
        id: 'task-004',
        projectId: 'proj-001',
        name: 'Bridge Construction',
        assignedTo: 'Bridge Team',
        progress: 45,
        deadline: '2024-12-30',
        status: 'in-progress',
        priority: 'medium'
      },
      // Smart Grid Implementation tasks
      {
        id: 'task-005',
        projectId: 'proj-002',
        name: 'Grid Analysis',
        assignedTo: 'Technical Team A',
        progress: 100,
        deadline: '2024-04-15',
        status: 'completed',
        priority: 'high'
      },
      {
        id: 'task-006',
        projectId: 'proj-002',
        name: 'Smart Meter Installation',
        assignedTo: 'Installation Team',
        progress: 60,
        deadline: '2024-10-30',
        status: 'in-progress',
        priority: 'medium'
      }
    ];

    // Initialize sample resources
    const sampleResources = [
      {
        id: 'res-001',
        projectId: 'proj-001',
        type: 'machinery',
        name: 'Excavators',
        allocated: 15,
        available: 12,
        utilization: 80
      },
      {
        id: 'res-002',
        projectId: 'proj-001',
        type: 'workers',
        name: 'Construction Workers',
        allocated: 250,
        available: 230,
        utilization: 92
      },
      {
        id: 'res-003',
        projectId: 'proj-001',
        type: 'materials',
        name: 'Cement (tonnes)',
        allocated: 5000,
        available: 4200,
        utilization: 84
      }
    ];

    // Initialize sample alerts
    const sampleAlerts = [
      {
        id: 'alert-001',
        projectId: 'proj-001',
        type: 'warning',
        title: 'Foundation Work Delayed',
        message: 'Foundation work is delayed by 5 days due to monsoon conditions',
        timestamp: new Date().toISOString(),
        severity: 'medium',
        isRead: false
      },
      {
        id: 'alert-002',
        projectId: 'proj-001',
        type: 'info',
        title: 'Resource Shortage Alert',
        message: 'Cement supply reduced by 20% - consider alternative suppliers',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        severity: 'high',
        isRead: false
      },
      {
        id: 'alert-003',
        projectId: 'proj-002',
        type: 'success',
        title: 'Milestone Achieved',
        message: 'Smart meter installation reached 60% completion',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        severity: 'low',
        isRead: true
      }
    ];

    // Store all sample data
    await kv.set('projects', sampleProjects);
    await kv.set('tasks', sampleTasks);
    await kv.set('resources', sampleResources);
    await kv.set('alerts', sampleAlerts);
    await kv.set('projects_initialized', true);

    console.log('Sample data initialized successfully');
  } catch (error) {
    console.log('Error initializing sample data:', error);
  }
};

// Initialize data on startup
initializeSampleData();

// Dashboard endpoints
app.get("/make-server-cea9412a/dashboard/summary", async (c) => {
  try {
    const projects = await kv.get('projects') || [];
    const tasks = await kv.get('tasks') || [];
    const alerts = await kv.get('alerts') || [];
    
    const totalProjects = projects.length;
    const onTimeProjects = projects.filter(p => p.delays === 0).length;
    const delayedProjects = projects.filter(p => p.delays > 0).length;
    const avgCompletion = projects.reduce((sum, p) => sum + p.completion, 0) / totalProjects;
    
    // Calculate resource utilization
    const resources = await kv.get('resources') || [];
    const avgUtilization = resources.reduce((sum, r) => sum + r.utilization, 0) / resources.length;
    
    const summary = {
      totalProjects,
      onTimePercentage: Math.round((onTimeProjects / totalProjects) * 100),
      delayedPercentage: Math.round((delayedProjects / totalProjects) * 100),
      avgResourceUtilization: Math.round(avgUtilization),
      avgCompletion: Math.round(avgCompletion),
      unreadAlerts: alerts.filter(a => !a.isRead).length
    };
    
    return c.json(summary);
  } catch (error) {
    console.log('Dashboard summary error:', error);
    return c.json({ error: 'Failed to fetch dashboard summary' }, 500);
  }
});

// Projects endpoints
app.get("/make-server-cea9412a/projects", async (c) => {
  try {
    const projects = await kv.get('projects') || [];
    return c.json(projects);
  } catch (error) {
    console.log('Projects fetch error:', error);
    return c.json({ error: 'Failed to fetch projects' }, 500);
  }
});

app.get("/make-server-cea9412a/projects/:id", async (c) => {
  try {
    const projectId = c.req.param('id');
    const projects = await kv.get('projects') || [];
    const project = projects.find(p => p.id === projectId);
    
    if (!project) {
      return c.json({ error: 'Project not found' }, 404);
    }
    
    const tasks = await kv.get('tasks') || [];
    const resources = await kv.get('resources') || [];
    const alerts = await kv.get('alerts') || [];
    
    const projectTasks = tasks.filter(t => t.projectId === projectId);
    const projectResources = resources.filter(r => r.projectId === projectId);
    const projectAlerts = alerts.filter(a => a.projectId === projectId);
    
    return c.json({
      ...project,
      tasks: projectTasks,
      resources: projectResources,
      alerts: projectAlerts
    });
  } catch (error) {
    console.log('Project detail fetch error:', error);
    return c.json({ error: 'Failed to fetch project details' }, 500);
  }
});

// Tasks endpoints
app.post("/make-server-cea9412a/tasks/:taskId/update", authMiddleware, async (c) => {
  try {
    const taskId = c.req.param('taskId');
    const { progress, status } = await c.req.json();
    
    const tasks = await kv.get('tasks') || [];
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
      return c.json({ error: 'Task not found' }, 404);
    }
    
    tasks[taskIndex] = { ...tasks[taskIndex], progress, status };
    await kv.set('tasks', tasks);
    
    return c.json({ success: true, task: tasks[taskIndex] });
  } catch (error) {
    console.log('Task update error:', error);
    return c.json({ error: 'Failed to update task' }, 500);
  }
});

// Resource allocation endpoints
app.post("/make-server-cea9412a/resources/allocate", authMiddleware, async (c) => {
  try {
    const { resourceId, newAllocation } = await c.req.json();
    
    const resources = await kv.get('resources') || [];
    const resourceIndex = resources.findIndex(r => r.id === resourceId);
    
    if (resourceIndex === -1) {
      return c.json({ error: 'Resource not found' }, 404);
    }
    
    resources[resourceIndex] = { 
      ...resources[resourceIndex], 
      allocated: newAllocation,
      utilization: Math.round((newAllocation / resources[resourceIndex].available) * 100)
    };
    
    await kv.set('resources', resources);
    
    return c.json({ success: true, resource: resources[resourceIndex] });
  } catch (error) {
    console.log('Resource allocation error:', error);
    return c.json({ error: 'Failed to allocate resource' }, 500);
  }
});

// Alerts endpoints
app.get("/make-server-cea9412a/alerts", async (c) => {
  try {
    const alerts = await kv.get('alerts') || [];
    return c.json(alerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
  } catch (error) {
    console.log('Alerts fetch error:', error);
    return c.json({ error: 'Failed to fetch alerts' }, 500);
  }
});

app.post("/make-server-cea9412a/alerts/:alertId/read", authMiddleware, async (c) => {
  try {
    const alertId = c.req.param('alertId');
    const alerts = await kv.get('alerts') || [];
    const alertIndex = alerts.findIndex(a => a.id === alertId);
    
    if (alertIndex === -1) {
      return c.json({ error: 'Alert not found' }, 404);
    }
    
    alerts[alertIndex].isRead = true;
    await kv.set('alerts', alerts);
    
    return c.json({ success: true });
  } catch (error) {
    console.log('Alert mark read error:', error);
    return c.json({ error: 'Failed to mark alert as read' }, 500);
  }
});

// Enhanced multilingual chatbot endpoint with context awareness
app.post("/make-server-cea9412a/chatbot", async (c) => {
  try {
    const { message, language = 'en', context } = await c.req.json();
    
    // Get real project data for context-aware responses
    const projects = await kv.get('projects') || [];
    const alerts = await kv.get('alerts') || [];
    
    // Enhanced multilingual responses
    const responses = {
      en: {
        greeting: "Hello! I'm your AI Construction Assistant. I can help you with project status, GPS tracking, resource management, and more. How can I assist you?",
        projectStatus: "I can provide real-time status for all your projects. We currently have active projects including highway expansion, smart grid implementation, and solar power plants.",
        projectList: `Here are your active projects:\n${projects.map(p => `• ${p.name}: ${p.completion}% complete ${p.delays > 0 ? `(${p.delays} days delayed)` : '(on track)'}`).join('\n')}`,
        gpsStatus: `GPS tracking is active for ${projects.filter(p => p.gpsTracking?.isActive).length} projects. All sites are being monitored in real-time.`,
        delays: `Currently ${projects.filter(p => p.delays > 0).length} projects have delays. The main issues are weather conditions and material supply.`,
        budget: `Total budget utilization: ₹${(projects.reduce((sum, p) => sum + p.spent, 0) / 1e9).toFixed(1)}B out of ₹${(projects.reduce((sum, p) => sum + p.budget, 0) / 1e9).toFixed(1)}B allocated.`,
        alerts: `You have ${alerts.filter(a => !a.isRead).length} unread alerts. The most recent alert is about ${alerts[0]?.title || 'system updates'}.`,
        help: "I can help with:\n• Real-time project monitoring\n• GPS location tracking\n• Resource allocation\n• Budget analysis\n• Progress reports\n• Alert management\n• Video updates\n• Voice commands"
      },
      hi: {
        greeting: "नमस्ते! मैं आपका AI निर्माण सहायक हूं। मैं परियोजना स्थिति, GPS ट्रैकिंग, संसाधन प्रबंधन में मदद कर सकता हूं। कैसे सहायता करूं?",
        projectStatus: "मैं आपकी सभी परियोजनाओं की real-time स्थिति बता सकता हूं। वर्तमान में हमारी सक्रिय परियोजनाएं हैं।",
        projectList: `यहाँ आपकी सक्रिय परियोजनाएं हैं:\n${projects.map(p => `• ${p.name}: ${p.completion}% पूर्ण ${p.delays > 0 ? `(${p.delays} दिन देर)` : '(समय पर)'}`).join('\n')}`,
        gpsStatus: `${projects.filter(p => p.gpsTracking?.isActive).length} परियोजनाओं के लिए GPS ट्रैकिंग सक्रिय है।`,
        budget: `कुल बजट उपयोग: ₹${(projects.reduce((sum, p) => sum + p.spent, 0) / 1e9).toFixed(1)}B आवंटित ₹${(projects.reduce((sum, p) => sum + p.budget, 0) / 1e9).toFixed(1)}B में से।`,
        help: "मैं इनमें मदद कर सकता हूं:\n• Real-time परियोजना निगरानी\n• GPS स्थान ट्रैकिंग\n• संसाधन आवंटन\n• बजट विश्लेषण"
      },
      kn: {
        greeting: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ AI ನಿರ್ಮಾಣ ಸಹಾಯಕ. ಯೋಜನೆ ಸ್ಥಿತಿ, GPS ಟ್ರ್ಯಾಕಿಂಗ್, ಸಂಪನ್ಮೂಲ ನಿರ್ವಹಣೆಯಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.",
        projectStatus: "ನಿಮ್ಮ ಎಲ್ಲಾ ಯೋಜನೆಗಳ real-time ಸ್ಥಿತಿ ಒದಗಿಸಬಲ್ಲೆ।",
        projectList: `ನಿಮ್ಮ ಸಕ್ರಿಯ ಯೋಜನೆಗಳು:\n${projects.map(p => `• ${p.name}: ${p.completion}% ಪೂರ್ಣ ${p.delays > 0 ? `(${p.delays} ದಿನ ವಿಳಂಬ)` : '(ಸಮಯಕ್ಕೆ)'}`).join('\n')}`,
        help: "ನಾನು ಇವುಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ:\n• Real-time ಯೋಜನೆ ಮೇಲ್ವಿಚಾರಣೆ\n• GPS ಸ್ಥಾನ ಟ್ರ್ಯಾಕಿಂಗ್"
      }
    };
    
    // Enhanced pattern matching with context awareness
    const lowerMessage = message.toLowerCase();
    let response = "";
    let voiceEnabled = true;
    
    // Greeting patterns
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('namaste') || lowerMessage.includes('नमस्ते') || lowerMessage.includes('ನಮಸ್ಕಾರ')) {
      response = responses[language]?.greeting || responses.en.greeting;
    }
    // Project status queries
    else if (lowerMessage.includes('project') && (lowerMessage.includes('status') || lowerMessage.includes('list') || lowerMessage.includes('show'))) {
      response = responses[language]?.projectList || responses.en.projectList;
    }
    // GPS and location queries
    else if (lowerMessage.includes('gps') || lowerMessage.includes('location') || lowerMessage.includes('track') || lowerMessage.includes('where')) {
      response = responses[language]?.gpsStatus || responses.en.gpsStatus;
    }
    // Delay queries
    else if (lowerMessage.includes('delay') || lowerMessage.includes('behind') || lowerMessage.includes('late')) {
      response = responses[language]?.delays || responses.en.delays;
    }
    // Budget queries
    else if (lowerMessage.includes('budget') || lowerMessage.includes('cost') || lowerMessage.includes('money') || lowerMessage.includes('spent')) {
      response = responses[language]?.budget || responses.en.budget;
    }
    // Alert queries
    else if (lowerMessage.includes('alert') || lowerMessage.includes('notification') || lowerMessage.includes('warning')) {
      response = responses[language]?.alerts || responses.en.alerts;
    }
    // Help queries
    else if (lowerMessage.includes('help') || lowerMessage.includes('assist') || lowerMessage.includes('can you')) {
      response = responses[language]?.help || responses.en.help;
    }
    // Specific project queries
    else if (lowerMessage.includes('highway') || lowerMessage.includes('road')) {
      const highway = projects.find(p => p.name.toLowerCase().includes('highway'));
      response = highway ? 
        `Highway Expansion Project is ${highway.completion}% complete. ${highway.delays > 0 ? `Currently ${highway.delays} days delayed due to monsoon conditions.` : 'Project is on track.'} Location: ${highway.location.address}` :
        'No highway projects found.';
    }
    else if (lowerMessage.includes('solar') || lowerMessage.includes('power')) {
      const solar = projects.find(p => p.name.toLowerCase().includes('solar'));
      response = solar ? 
        `Solar Power Plant is ${solar.completion}% complete in ${solar.location.address}. ${solar.gpsTracking.workerCount} workers are currently active on site.` :
        'No solar projects found.';
    }
    else if (lowerMessage.includes('metro') || lowerMessage.includes('train')) {
      const metro = projects.find(p => p.name.toLowerCase().includes('metro'));
      response = metro ? 
        `Metro Rail Extension is ${metro.completion}% complete. Underground construction is progressing with ${metro.gpsTracking.equipmentActive} equipment units active.` :
        'No metro projects found.';
    }
    // Default response
    else {
      response = responses[language]?.greeting || responses.en.greeting;
    }
    
    return c.json({ 
      response, 
      language, 
      voiceEnabled,
      suggestions: [
        'Show project status',
        'GPS locations',
        'Budget summary',
        'Recent alerts'
      ]
    });
  } catch (error) {
    console.log('Chatbot error:', error);
    return c.json({ error: 'Failed to process chatbot request' }, 500);
  }
});

// GPS tracking endpoints
app.get("/make-server-cea9412a/gps/locations", async (c) => {
  try {
    const projects = await kv.get('projects') || [];
    const locations = projects.map(project => ({
      id: project.id,
      name: project.name,
      location: project.location,
      status: project.delays > 0 ? 'delayed' : project.completion === 100 ? 'completed' : 'active',
      completion: project.completion,
      gpsTracking: project.gpsTracking || {
        isActive: false,
        lastUpdate: new Date().toISOString(),
        workerCount: 0,
        vehicleCount: 0,
        equipmentActive: 0
      },
      lastUpdate: new Date().toISOString()
    }));
    
    return c.json(locations);
  } catch (error) {
    console.log('GPS locations error:', error);
    return c.json({ error: 'Failed to fetch GPS locations' }, 500);
  }
});

// Video generation endpoints
app.get("/make-server-cea9412a/videos/:projectId", async (c) => {
  try {
    const projectId = c.req.param('projectId');
    const projects = await kv.get('projects') || [];
    const project = projects.find(p => p.id === projectId);
    
    if (!project) {
      return c.json({ error: 'Project not found' }, 404);
    }
    
    return c.json({
      projectId,
      video: project.videos,
      aiGenerated: true,
      lastGenerated: new Date().toISOString()
    });
  } catch (error) {
    console.log('Video fetch error:', error);
    return c.json({ error: 'Failed to fetch project video' }, 500);
  }
});

// Generate new AI video for project
app.post("/make-server-cea9412a/videos/:projectId/generate", authMiddleware, async (c) => {
  try {
    const projectId = c.req.param('projectId');
    const projects = await kv.get('projects') || [];
    const projectIndex = projects.findIndex(p => p.id === projectId);
    
    if (projectIndex === -1) {
      return c.json({ error: 'Project not found' }, 404);
    }
    
    // Simulate AI video generation
    const newVideo = {
      id: `vid-${Date.now()}`,
      title: `AI Generated Progress Update - ${projects[projectIndex].name}`,
      thumbnail: `https://images.unsplash.com/photo-${Math.floor(Math.random() * 1000000000)}?w=800&h=450&fit=crop`,
      duration: `${Math.floor(Math.random() * 3) + 2}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
      generated: new Date().toISOString(),
      type: 'ai_generated'
    };
    
    projects[projectIndex].videos.latest = newVideo;
    await kv.set('projects', projects);
    
    return c.json({ success: true, video: newVideo });
  } catch (error) {
    console.log('Video generation error:', error);
    return c.json({ error: 'Failed to generate video' }, 500);
  }
});

// Real-time updates endpoint
app.get("/make-server-cea9412a/realtime/projects", async (c) => {
  try {
    const projects = await kv.get('projects') || [];
    
    // Simulate real-time updates by adding small random variations
    const updatedProjects = projects.map(project => ({
      ...project,
      lastUpdate: new Date().toISOString(),
      // Simulate minor progress updates
      completion: Math.min(100, project.completion + Math.random() * 0.1)
    }));
    
    await kv.set('projects', updatedProjects);
    return c.json(updatedProjects);
  } catch (error) {
    console.log('Real-time projects error:', error);
    return c.json({ error: 'Failed to fetch real-time project data' }, 500);
  }
});

// Enhanced expenditure tracking endpoints
app.get("/make-server-cea9412a/expenditures", async (c) => {
  try {
    let expenditures = await kv.get('expenditures');
    
    if (!expenditures) {
      // Initialize detailed expenditure data
      expenditures = [
        {
          id: 'exp-001',
          projectId: 'proj-001',
          projectName: 'Highway Expansion Project',
          totalAmount: 9750000000,
          categories: {
            materials: { amount: 4200000000, percentage: 43.1, items: [
              { name: 'Cement', amount: 1500000000, vendor: 'ACC Limited', date: '2024-08-15', invoiceId: 'INV-001' },
              { name: 'Steel Reinforcement', amount: 1800000000, vendor: 'Tata Steel', date: '2024-08-20', invoiceId: 'INV-002' },
              { name: 'Aggregates', amount: 900000000, vendor: 'Local Suppliers', date: '2024-09-01', invoiceId: 'INV-003' }
            ]},
            labor: { amount: 2925000000, percentage: 30, items: [
              { name: 'Construction Workers', amount: 1500000000, vendor: 'Labor Contractors', date: '2024-08-01', invoiceId: 'PAYROLL-001' },
              { name: 'Engineers & Supervisors', amount: 900000000, vendor: 'Technical Staff', date: '2024-08-01', invoiceId: 'PAYROLL-002' },
              { name: 'Equipment Operators', amount: 525000000, vendor: 'Specialized Workers', date: '2024-08-15', invoiceId: 'PAYROLL-003' }
            ]},
            equipment: { amount: 1950000000, percentage: 20, items: [
              { name: 'Excavators Rental', amount: 750000000, vendor: 'Heavy Equipment Co.', date: '2024-07-15', invoiceId: 'RENT-001' },
              { name: 'Concrete Mixers', amount: 600000000, vendor: 'Construction Equipment Ltd.', date: '2024-08-01', invoiceId: 'RENT-002' },
              { name: 'Transportation Vehicles', amount: 450000000, vendor: 'Transport Solutions', date: '2024-08-10', invoiceId: 'RENT-003' },
              { name: 'Crane Operations', amount: 150000000, vendor: 'Crane Services', date: '2024-09-01', invoiceId: 'RENT-004' }
            ]},
            overhead: { amount: 675000000, percentage: 6.9, items: [
              { name: 'Site Management', amount: 300000000, vendor: 'Management Team', date: '2024-08-01', invoiceId: 'MGMT-001' },
              { name: 'Utilities & Communication', amount: 225000000, vendor: 'Various Utilities', date: '2024-08-15', invoiceId: 'UTIL-001' },
              { name: 'Safety Equipment', amount: 150000000, vendor: 'Safety Solutions', date: '2024-07-20', invoiceId: 'SAFE-001' }
            ]}
          },
          timeline: [
            { month: 'Jan 2024', amount: 1200000000, cumulative: 1200000000 },
            { month: 'Feb 2024', amount: 1500000000, cumulative: 2700000000 },
            { month: 'Mar 2024', amount: 1800000000, cumulative: 4500000000 },
            { month: 'Apr 2024', amount: 1350000000, cumulative: 5850000000 },
            { month: 'May 2024', amount: 1200000000, cumulative: 7050000000 },
            { month: 'Jun 2024', amount: 900000000, cumulative: 7950000000 },
            { month: 'Jul 2024', amount: 750000000, cumulative: 8700000000 },
            { month: 'Aug 2024', amount: 600000000, cumulative: 9300000000 },
            { month: 'Sep 2024', amount: 450000000, cumulative: 9750000000 }
          ],
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'exp-002',
          projectId: 'proj-002',
          projectName: 'Smart Grid Implementation',
          totalAmount: 3825000000,
          categories: {
            materials: { amount: 1912500000, percentage: 50, items: [
              { name: 'Smart Meters', amount: 1200000000, vendor: 'Grid Tech Solutions', date: '2024-07-01', invoiceId: 'INV-101' },
              { name: 'Control Systems', amount: 450000000, vendor: 'Automation Corp', date: '2024-08-15', invoiceId: 'INV-102' },
              { name: 'Communication Equipment', amount: 262500000, vendor: 'Telecom Systems', date: '2024-09-01', invoiceId: 'INV-103' }
            ]},
            labor: { amount: 1147500000, percentage: 30, items: [
              { name: 'Technical Installation Team', amount: 750000000, vendor: 'Tech Workers Union', date: '2024-07-01', invoiceId: 'TECH-001' },
              { name: 'Software Engineers', amount: 397500000, vendor: 'IT Specialists', date: '2024-08-01', invoiceId: 'TECH-002' }
            ]},
            equipment: { amount: 573750000, percentage: 15, items: [
              { name: 'Installation Tools', amount: 300000000, vendor: 'Tool Rental Co.', date: '2024-07-15', invoiceId: 'TOOL-001' },
              { name: 'Testing Equipment', amount: 273750000, vendor: 'Testing Solutions', date: '2024-08-20', invoiceId: 'TOOL-002' }
            ]},
            overhead: { amount: 191250000, percentage: 5, items: [
              { name: 'Project Management', amount: 120000000, vendor: 'PM Team', date: '2024-07-01', invoiceId: 'PM-001' },
              { name: 'Quality Assurance', amount: 71250000, vendor: 'QA Team', date: '2024-08-01', invoiceId: 'QA-001' }
            ]}
          },
          timeline: [
            { month: 'Mar 2024', amount: 450000000, cumulative: 450000000 },
            { month: 'Apr 2024', amount: 600000000, cumulative: 1050000000 },
            { month: 'May 2024', amount: 525000000, cumulative: 1575000000 },
            { month: 'Jun 2024', amount: 450000000, cumulative: 2025000000 },
            { month: 'Jul 2024', amount: 525000000, cumulative: 2550000000 },
            { month: 'Aug 2024', amount: 600000000, cumulative: 3150000000 },
            { month: 'Sep 2024', amount: 675000000, cumulative: 3825000000 }
          ],
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'exp-003',
          projectId: 'proj-003',
          projectName: 'Solar Power Plant Setup',
          totalAmount: 10800000000,
          categories: {
            materials: { amount: 6480000000, percentage: 60, items: [
              { name: 'Solar Panels', amount: 4500000000, vendor: 'Solar Tech India', date: '2024-06-01', invoiceId: 'SOLAR-001' },
              { name: 'Inverters', amount: 1080000000, vendor: 'Power Electronics', date: '2024-07-15', invoiceId: 'SOLAR-002' },
              { name: 'Mounting Structures', amount: 540000000, vendor: 'Steel Fabricators', date: '2024-08-01', invoiceId: 'SOLAR-003' },
              { name: 'Cables & Wiring', amount: 360000000, vendor: 'Cable Systems', date: '2024-08-20', invoiceId: 'SOLAR-004' }
            ]},
            labor: { amount: 2160000000, percentage: 20, items: [
              { name: 'Installation Crew', amount: 1200000000, vendor: 'Solar Installation Co.', date: '2024-06-15', invoiceId: 'INSTALL-001' },
              { name: 'Electrical Engineers', amount: 600000000, vendor: 'Engineering Services', date: '2024-07-01', invoiceId: 'INSTALL-002' },
              { name: 'Project Supervisors', amount: 360000000, vendor: 'Supervision Team', date: '2024-07-15', invoiceId: 'INSTALL-003' }
            ]},
            equipment: { amount: 1620000000, percentage: 15, items: [
              { name: 'Construction Equipment', amount: 900000000, vendor: 'Heavy Machinery', date: '2024-06-10', invoiceId: 'EQUIP-001' },
              { name: 'Testing Instruments', amount: 432000000, vendor: 'Test Equipment Co.', date: '2024-08-01', invoiceId: 'EQUIP-002' },
              { name: 'Transportation', amount: 288000000, vendor: 'Logistics Provider', date: '2024-07-20', invoiceId: 'EQUIP-003' }
            ]},
            overhead: { amount: 540000000, percentage: 5, items: [
              { name: 'Site Development', amount: 300000000, vendor: 'Site Preparation', date: '2024-05-15', invoiceId: 'SITE-001' },
              { name: 'Administrative Costs', amount: 150000000, vendor: 'Admin Services', date: '2024-06-01', invoiceId: 'ADMIN-001' },
              { name: 'Insurance & Permits', amount: 90000000, vendor: 'Various Authorities', date: '2024-05-20', invoiceId: 'PERMIT-001' }
            ]}
          },
          timeline: [
            { month: 'Feb 2024', amount: 600000000, cumulative: 600000000 },
            { month: 'Mar 2024', amount: 1200000000, cumulative: 1800000000 },
            { month: 'Apr 2024', amount: 1500000000, cumulative: 3300000000 },
            { month: 'May 2024', amount: 1800000000, cumulative: 5100000000 },
            { month: 'Jun 2024', amount: 1650000000, cumulative: 6750000000 },
            { month: 'Jul 2024', amount: 1350000000, cumulative: 8100000000 },
            { month: 'Aug 2024', amount: 1500000000, cumulative: 9600000000 },
            { month: 'Sep 2024', amount: 1200000000, cumulative: 10800000000 }
          ],
          lastUpdated: new Date().toISOString()
        }
      ];
      
      await kv.set('expenditures', expenditures);
    }
    
    return c.json(expenditures);
  } catch (error) {
    console.log('Expenditures fetch error:', error);
    return c.json({ error: 'Failed to fetch expenditures' }, 500);
  }
});

// Get expenditure details for a specific project
app.get("/make-server-cea9412a/expenditures/:projectId", async (c) => {
  try {
    const projectId = c.req.param('projectId');
    const expenditures = await kv.get('expenditures') || [];
    const expenditure = expenditures.find(exp => exp.projectId === projectId);
    
    if (!expenditure) {
      return c.json({ error: 'Expenditure data not found for this project' }, 404);
    }
    
    return c.json(expenditure);
  } catch (error) {
    console.log('Project expenditure fetch error:', error);
    return c.json({ error: 'Failed to fetch project expenditure' }, 500);
  }
});

// Generate comprehensive report with expenditure details
app.post("/make-server-cea9412a/reports/generate", async (c) => {
  try {
    const { format = 'pdf', projectId, startDate, endDate, reportType } = await c.req.json();
    
    const [projects, expenditures, tasks, resources, alerts] = await Promise.all([
      kv.get('projects') || [],
      kv.get('expenditures') || [],
      kv.get('tasks') || [],
      kv.get('resources') || [],
      kv.get('alerts') || []
    ]);
    
    // Filter data based on parameters
    let filteredProjects = projects;
    let filteredExpenditures = expenditures;
    
    if (projectId && projectId !== 'all') {
      filteredProjects = projects.filter(p => p.id === projectId);
      filteredExpenditures = expenditures.filter(exp => exp.projectId === projectId);
    }
    
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      filteredProjects = filteredProjects.filter(p => {
        const pDate = new Date(p.startDate);
        return pDate >= start && pDate <= end;
      });
    }
    
    // Generate report data
    const reportData = {
      generatedAt: new Date().toISOString(),
      format,
      reportType,
      period: { startDate, endDate },
      summary: {
        totalProjects: filteredProjects.length,
        totalBudget: filteredProjects.reduce((sum, p) => sum + p.budget, 0),
        totalSpent: filteredProjects.reduce((sum, p) => sum + p.spent, 0),
        avgCompletion: Math.round(filteredProjects.reduce((sum, p) => sum + p.completion, 0) / filteredProjects.length),
        onTimeProjects: filteredProjects.filter(p => p.delays === 0).length,
        delayedProjects: filteredProjects.filter(p => p.delays > 0).length
      },
      projects: filteredProjects.map(project => {
        const projectExp = filteredExpenditures.find(exp => exp.projectId === project.id);
        return {
          ...project,
          expenditure: projectExp || null
        };
      }),
      expenditures: filteredExpenditures,
      totalExpenditureByCategory: filteredExpenditures.reduce((acc, exp) => {
        Object.keys(exp.categories).forEach(category => {
          if (!acc[category]) acc[category] = 0;
          acc[category] += exp.categories[category].amount;
        });
        return acc;
      }, {}),
      downloadUrl: `/make-server-cea9412a/reports/download/${Date.now()}-${format}`,
      fileName: `ConstrTrack_Report_${new Date().toISOString().split('T')[0]}.${format}`
    };
    
    // Store report for download
    await kv.set(`report_${Date.now()}`, reportData);
    
    return c.json(reportData);
  } catch (error) {
    console.log('Report generation error:', error);
    return c.json({ error: 'Failed to generate report' }, 500);
  }
});

// Download generated report
app.get("/make-server-cea9412a/reports/download/:reportId", async (c) => {
  try {
    const reportId = c.req.param('reportId');
    const reportKey = `report_${reportId.split('-')[0]}`;
    const reportData = await kv.get(reportKey);
    
    if (!reportData) {
      return c.json({ error: 'Report not found or expired' }, 404);
    }
    
    const format = reportId.split('-')[1];
    let content = '';
    let contentType = 'text/plain';
    
    if (format === 'csv') {
      contentType = 'text/csv';
      content = generateCSVReport(reportData);
    } else if (format === 'json') {
      contentType = 'application/json';
      content = JSON.stringify(reportData, null, 2);
    } else {
      // Default to text format
      content = generateTextReport(reportData);
    }
    
    return new Response(content, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${reportData.fileName}"`,
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (error) {
    console.log('Report download error:', error);
    return c.json({ error: 'Failed to download report' }, 500);
  }
});

// Helper function to generate CSV report
function generateCSVReport(reportData) {
  let csv = 'Project Name,Completion %,Budget (₹),Spent (₹),Status,Manager,Delays (days)\n';
  
  reportData.projects.forEach(project => {
    csv += `"${project.name}",${project.completion},${project.budget},${project.spent},"${project.delays > 0 ? 'Delayed' : 'On Track'}","${project.manager}",${project.delays}\n`;
  });
  
  csv += '\n\nExpenditure Summary by Category:\n';
  csv += 'Category,Amount (₹),Percentage\n';
  
  Object.entries(reportData.totalExpenditureByCategory).forEach(([category, amount]) => {
    const percentage = ((amount / reportData.summary.totalSpent) * 100).toFixed(1);
    csv += `"${category}",${amount},${percentage}%\n`;
  });
  
  return csv;
}

// Helper function to generate text report
function generateTextReport(reportData) {
  return `
CONSTRUCTION PROJECT MONITORING REPORT - ConstrTrack
Ministry of Power
Generated on: ${new Date(reportData.generatedAt).toLocaleString()}

===========================================
EXECUTIVE SUMMARY
===========================================

Total Projects: ${reportData.summary.totalProjects}
Projects On Track: ${reportData.summary.onTimeProjects}
Delayed Projects: ${reportData.summary.delayedProjects}
Completed Projects: ${reportData.projects.filter(p => p.completion === 100).length}

Budget Overview:
- Total Allocated: ₹${(reportData.summary.totalBudget / 1e9).toFixed(1)}B
- Total Spent: ₹${(reportData.summary.totalSpent / 1e9).toFixed(1)}B
- Utilization Rate: ${((reportData.summary.totalSpent / reportData.summary.totalBudget) * 100).toFixed(1)}%

Performance Metrics:
- Average Completion: ${reportData.summary.avgCompletion}%
- On-Time Delivery Rate: ${((reportData.summary.onTimeProjects / reportData.summary.totalProjects) * 100).toFixed(1)}%

===========================================
DETAILED EXPENDITURE ANALYSIS
===========================================

${reportData.expenditures.map(exp => `
Project: ${exp.projectName}
Total Expenditure: ₹${(exp.totalAmount / 1e9).toFixed(2)}B

Category Breakdown:
${Object.entries(exp.categories).map(([category, data]) => `
  ${category.toUpperCase()}:
  - Amount: ₹${(data.amount / 1e9).toFixed(2)}B (${data.percentage}%)
  - Items: ${data.items.length} line items
  - Latest: ${data.items[0]?.name} - ₹${(data.items[0]?.amount / 1e6).toFixed(1)}M`).join('\n')}

Timeline Summary:
${exp.timeline.slice(-3).map(t => `  ${t.month}: ₹${(t.amount / 1e6).toFixed(1)}M (Cumulative: ₹${(t.cumulative / 1e9).toFixed(2)}B)`).join('\n')}
`).join('\n---\n')}

===========================================
PROJECT DETAILS
===========================================

${reportData.projects.map(project => `
Project: ${project.name}
Manager: ${project.manager}
Status: ${project.delays > 0 ? `Delayed (${project.delays} days)` : 'On Track'}
Completion: ${project.completion}%
Budget: ₹${(project.budget / 1e9).toFixed(1)}B
Spent: ₹${(project.spent / 1e9).toFixed(1)}B
Priority: ${project.priority}
Location: ${project.location?.address || 'N/A'}
---`).join('\n')}

===========================================
RECOMMENDATIONS
===========================================

1. Focus on delayed projects to bring them back on track
2. Optimize resource allocation for better efficiency
3. Monitor expenditure categories with highest variance
4. Implement cost control measures for overbudget categories
5. Regular monitoring and progress reviews
6. Enhanced stakeholder communication

Report generated by ConstrTrack Dashboard System
`;
}

Deno.serve(app.fetch);