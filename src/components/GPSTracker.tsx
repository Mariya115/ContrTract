import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  MapPin, 
  Navigation, 
  Users, 
  Truck, 
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle,
  Zap,
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface GPSLocation {
  id: string;
  name: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  status: 'active' | 'delayed' | 'completed';
  completion: number;
  gpsTracking?: {
    isActive: boolean;
    lastUpdate: string;
    workerCount: number;
    vehicleCount: number;
    equipmentActive: number;
  };
  lastUpdate: string;
}

interface GPSTrackerProps {
  onLocationSelect?: (location: GPSLocation) => void;
}

export const GPSTracker: React.FC<GPSTrackerProps> = ({ onLocationSelect }) => {
  const [locations, setLocations] = useState<GPSLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<GPSLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchGPSLocations = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/gps/locations`, {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` }
      });
      const data = await response.json();
      setLocations(data);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error fetching GPS locations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGPSLocations();
    // Update every 10 seconds for real-time tracking
    const interval = setInterval(fetchGPSLocations, 10000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 dark:text-green-400';
      case 'delayed': return 'text-red-600 dark:text-red-400';
      case 'completed': return 'text-blue-600 dark:text-blue-400';
      default: return 'text-slate-600 dark:text-slate-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return CheckCircle;
      case 'delayed': return AlertTriangle;
      case 'completed': return CheckCircle;
      default: return Activity;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Active</Badge>;
      case 'delayed': return <Badge variant="destructive">Delayed</Badge>;
      case 'completed': return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Completed</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            Real-time GPS Tracking
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Live monitoring of construction sites across India
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-sm text-slate-500">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchGPSLocations}
            className="hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Map Placeholder */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <Card className="border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
            <CardTitle className="flex items-center space-x-2">
              <Navigation className="h-5 w-5" />
              <span>Live Project Locations</span>
            </CardTitle>
            <CardDescription className="text-green-100">
              Interactive map showing real-time project status and GPS coordinates
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="relative h-96 bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950">
              {/* Simulated Map Interface */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="relative w-80 h-60 bg-slate-200 dark:bg-slate-700 rounded-lg mx-auto overflow-hidden">
                    {/* Simulated map background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900 dark:to-blue-900"></div>
                    
                    {/* Project markers */}
                    {locations.map((location, index) => {
                      const StatusIcon = getStatusIcon(location.status);
                      return (
                        <motion.div
                          key={location.id}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: index * 0.2 }}
                          className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2`}
                          style={{
                            left: `${20 + (index * 15)}%`,
                            top: `${30 + (index * 10)}%`
                          }}
                          onClick={() => {
                            setSelectedLocation(location);
                            onLocationSelect?.(location);
                          }}
                        >
                          <div className={`p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110 ${
                            location.status === 'active' 
                              ? 'bg-green-500 hover:bg-green-600' 
                              : location.status === 'delayed'
                              ? 'bg-red-500 hover:bg-red-600'
                              : 'bg-blue-500 hover:bg-blue-600'
                          }`}>
                            <StatusIcon className="h-4 w-4 text-white" />
                          </div>
                          {location.gpsTracking?.isActive && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                  
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Interactive map with live GPS tracking • Click markers for details
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Location Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {locations.map((location, index) => (
          <motion.div
            key={location.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`cursor-pointer transition-all duration-200 ${
              selectedLocation?.id === location.id ? 'ring-2 ring-blue-500' : ''
            }`}
            onClick={() => setSelectedLocation(location)}
          >
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{location.name}</CardTitle>
                  {getStatusBadge(location.status)}
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
                  <MapPin className="h-4 w-4" />
                  <span>{location.location.address}</span>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Progress */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Progress</span>
                    <span className="text-sm">{location.completion}%</span>
                  </div>
                  <Progress value={location.completion} className="h-2" />
                </div>

                {/* GPS Tracking Status */}
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${
                      location.gpsTracking?.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                    }`}></div>
                    <span className="text-sm font-medium">
                      GPS {location.gpsTracking?.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    {location.gpsTracking?.lastUpdate ? new Date(location.gpsTracking.lastUpdate).toLocaleTimeString() : 'N/A'}
                  </span>
                </div>

                {/* Live Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-2 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <Users className="h-4 w-4 text-blue-600 dark:text-blue-400 mx-auto mb-1" />
                    <p className="text-xs text-slate-600 dark:text-slate-400">Workers</p>
                    <p className="font-semibold text-blue-600 dark:text-blue-400">
                      {location.gpsTracking?.workerCount || 0}
                    </p>
                  </div>
                  
                  <div className="text-center p-2 bg-green-50 dark:bg-green-950 rounded-lg">
                    <Truck className="h-4 w-4 text-green-600 dark:text-green-400 mx-auto mb-1" />
                    <p className="text-xs text-slate-600 dark:text-slate-400">Vehicles</p>
                    <p className="font-semibold text-green-600 dark:text-green-400">
                      {location.gpsTracking?.vehicleCount || 0}
                    </p>
                  </div>
                  
                  <div className="text-center p-2 bg-purple-50 dark:bg-purple-950 rounded-lg">
                    <Zap className="h-4 w-4 text-purple-600 dark:text-purple-400 mx-auto mb-1" />
                    <p className="text-xs text-slate-600 dark:text-slate-400">Equipment</p>
                    <p className="font-semibold text-purple-600 dark:text-purple-400">
                      {location.gpsTracking?.equipmentActive || 0}
                    </p>
                  </div>
                </div>

                {/* Coordinates */}
                <div className="text-xs text-slate-500 bg-slate-100 dark:bg-slate-700 p-2 rounded font-mono">
                  Lat: {location.location.lat.toFixed(4)}, Lng: {location.location.lng.toFixed(4)}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Selected Location Details */}
      {selectedLocation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Navigation className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <span>Selected Location: {selectedLocation.name}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Location Details</h4>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-slate-500">Address:</span> {selectedLocation.location.address}</p>
                    <p><span className="text-slate-500">Coordinates:</span> {selectedLocation.location.lat}, {selectedLocation.location.lng}</p>
                    <p><span className="text-slate-500">Status:</span> <span className={getStatusColor(selectedLocation.status)}>{selectedLocation.status}</span></p>
                    <p><span className="text-slate-500">Completion:</span> {selectedLocation.completion}%</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Live Activity</h4>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-slate-500">Active Workers:</span> {selectedLocation.gpsTracking?.workerCount || 0}</p>
                    <p><span className="text-slate-500">Vehicles on Site:</span> {selectedLocation.gpsTracking?.vehicleCount || 0}</p>
                    <p><span className="text-slate-500">Equipment Running:</span> {selectedLocation.gpsTracking?.equipmentActive || 0}</p>
                    <p><span className="text-slate-500">Last GPS Update:</span> {selectedLocation.gpsTracking?.lastUpdate ? new Date(selectedLocation.gpsTracking.lastUpdate).toLocaleString() : 'N/A'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};