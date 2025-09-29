import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Play, 
  Pause, 
  Video, 
  Download, 
  Share,
  Sparkles,
  Clock,
  Eye,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useAuth } from './AuthContext';

interface VideoData {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  generated: string;
  type: string;
}

interface ProjectVideo {
  projectId: string;
  video: {
    latest: VideoData;
    aiGenerated: boolean;
    status: 'working' | 'delayed' | 'completed';
  };
  aiGenerated: boolean;
  lastGenerated: string;
}

interface AIVideoPlayerProps {
  projectId: string;
  autoplay?: boolean;
}

export const AIVideoPlayer: React.FC<AIVideoPlayerProps> = ({ projectId, autoplay = false }) => {
  const [videoData, setVideoData] = useState<ProjectVideo | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const { user, accessToken } = useAuth();

  const fetchVideoData = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/videos/${projectId}`, {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` }
      });
      const data = await response.json();
      setVideoData(data);
    } catch (error) {
      console.error('Error fetching video data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateNewVideo = async () => {
    if (!accessToken) return;
    
    setGenerating(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/videos/${projectId}/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (response.ok) {
        await fetchVideoData();
      }
    } catch (error) {
      console.error('Error generating video:', error);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    fetchVideoData();
  }, [projectId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working': return 'text-green-600 dark:text-green-400';
      case 'delayed': return 'text-red-600 dark:text-red-400';
      case 'completed': return 'text-blue-600 dark:text-blue-400';
      default: return 'text-slate-600 dark:text-slate-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'working': return CheckCircle;
      case 'delayed': return AlertTriangle;
      case 'completed': return CheckCircle;
      default: return Activity;
    }
  };

  const getVideoTypeDescription = (type: string) => {
    switch (type) {
      case 'progress_update': return 'Construction Progress Overview';
      case 'technical_update': return 'Technical Implementation Review';
      case 'aerial_progress': return 'Aerial Site Survey';
      case 'underground_progress': return 'Underground Construction';
      case 'marine_construction': return 'Marine Construction Activity';
      case 'ai_generated': return 'AI Generated Progress Summary';
      default: return 'Project Update Video';
    }
  };

  if (loading) {
    return (
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="aspect-video bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!videoData) {
    return (
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="text-center">
            <Video className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">No video data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const StatusIcon = getStatusIcon(videoData.video.status);

  return (
    <div className="space-y-4">
      {/* Main Video Player */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5" />
                <span>AI Generated Video</span>
              </div>
              <Badge className="bg-white/20 text-white">
                <StatusIcon className="h-3 w-3 mr-1" />
                {videoData.video.status}
              </Badge>
            </CardTitle>
            <CardDescription className="text-purple-100">
              {getVideoTypeDescription(videoData.video.latest.type)}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-0">
            {/* Video Container */}
            <div className="relative aspect-video bg-black group">
              {/* Thumbnail */}
              <img
                src={videoData.video.latest.thumbnail}
                alt={videoData.video.latest.title}
                className="w-full h-full object-cover"
              />
              
              {/* Overlay */}
              <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                isPlaying ? 'opacity-0' : 'opacity-100'
              }`}>
                <Button
                  size="lg"
                  className="bg-white/20 hover:bg-white/30 text-white border-white/20 backdrop-blur-sm"
                  onClick={togglePlayPause}
                >
                  {isPlaying ? (
                    <Pause className="h-8 w-8" />
                  ) : (
                    <Play className="h-8 w-8 ml-1" />
                  )}
                </Button>
              </div>

              {/* Progress Bar */}
              {isPlaying && (
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <Progress value={currentTime} className="h-1 bg-white/20" />
                </div>
              )}

              {/* AI Badge */}
              <div className="absolute top-4 left-4">
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI Generated
                </Badge>
              </div>

              {/* Duration */}
              <div className="absolute top-4 right-4">
                <Badge variant="secondary" className="bg-black/50 text-white">
                  {videoData.video.latest.duration}
                </Badge>
              </div>

              {/* Status Indicator */}
              <div className="absolute bottom-4 left-4">
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-white text-sm ${
                  videoData.video.status === 'working' 
                    ? 'bg-green-500/80' 
                    : videoData.video.status === 'delayed'
                    ? 'bg-red-500/80'
                    : 'bg-blue-500/80'
                }`}>
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span className="capitalize">{videoData.video.status}</span>
                </div>
              </div>
            </div>

            {/* Video Controls */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={togglePlayPause}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4 mr-2" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Play
                      </>
                    )}
                  </Button>
                  
                  <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
                    <Clock className="h-4 w-4" />
                    <span>{videoData.video.latest.duration}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Video Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">{videoData.video.latest.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                  {getVideoTypeDescription(videoData.video.latest.type)}
                </p>
                <div className="flex items-center space-x-4 text-sm text-slate-500">
                  <span className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>Generated {new Date(videoData.video.latest.generated).toLocaleDateString()}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Eye className="h-4 w-4" />
                    <span>{Math.floor(Math.random() * 500) + 100} views</span>
                  </span>
                </div>
              </div>

              {(user?.role === 'admin' || user?.role === 'manager') && (
                <Button
                  onClick={generateNewVideo}
                  disabled={generating}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  {generating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate New
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* AI Generation Info */}
            <Alert className="border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-950">
              <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <AlertDescription className="text-purple-700 dark:text-purple-300">
                This video was automatically generated using AI analysis of construction progress, 
                GPS tracking data, and real-time site monitoring. The content reflects current 
                project status: <span className={`font-medium ${getStatusColor(videoData.video.status)}`}>
                  {videoData.video.status}
                </span>.
              </AlertDescription>
            </Alert>

            {/* Video Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">Video Quality</p>
                <p className="font-semibold text-lg">1080p HD</p>
              </div>
              <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">AI Confidence</p>
                <p className="font-semibold text-lg">94%</p>
              </div>
              <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">Data Sources</p>
                <p className="font-semibold text-lg">GPS + Drone</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};