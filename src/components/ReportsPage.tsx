import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Download, 
  Calendar, 
  Filter,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  BarChart3,
  PieChart,
  Activity,
  Users,
  Clock,
  Target,
  FileSpreadsheet,
  FilePdf,
  FileJson,
  Receipt,
  TrendingDown,
  Package,
  Wrench,
  HardHat,
  Building,
  Eye,
  ArrowUpRight,
  ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { DatePickerWithRange } from './ui/date-range-picker';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { toast } from 'sonner';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Project {
  id: string;
  name: string;
  completion: number;
  budget: number;
  spent: number;
  delays: number;
  status: string;
  priority: string;
  manager: string;
  startDate: string;
  endDate: string;
}

interface ExpenditureItem {
  name: string;
  amount: number;
  vendor: string;
  date: string;
  invoiceId: string;
}

interface ExpenditureCategory {
  amount: number;
  percentage: number;
  items: ExpenditureItem[];
}

interface ProjectExpenditure {
  id: string;
  projectId: string;
  projectName: string;
  totalAmount: number;
  categories: {
    materials: ExpenditureCategory;
    labor: ExpenditureCategory;
    equipment: ExpenditureCategory;
    overhead: ExpenditureCategory;
  };
  timeline: Array<{ month: string; amount: number; cumulative: number }>;
  lastUpdated: string;
}

interface ReportData {
  summary: {
    totalProjects: number;
    onTimeProjects: number;
    delayedProjects: number;
    completedProjects: number;
    totalBudget: number;
    totalSpent: number;
    avgCompletion: number;
    avgResourceUtilization: number;
  };
  projects: Project[];
  expenditures: ProjectExpenditure[];
  chartData: {
    completionTrend: Array<{ month: string; completion: number; target: number }>;
    budgetUtilization: Array<{ name: string; value: number; color: string }>;
    projectStatus: Array<{ status: string; count: number; color: string }>;
    resourceData: Array<{ resource: string; utilization: number; efficiency: number }>;
  };
}

export const ReportsPage: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [expenditures, setExpenditures] = useState<ProjectExpenditure[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReportType, setSelectedReportType] = useState('summary');
  const [selectedProject, setSelectedProject] = useState('all');
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: new Date(new Date().getFullYear(), 0, 1),
    to: new Date()
  });
  const [timeFilter, setTimeFilter] = useState<'7days' | '30days' | '90days' | 'custom'>('30days');
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().getMonth().toString());
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [selectedExpenditure, setSelectedExpenditure] = useState<ProjectExpenditure | null>(null);
  const [isExpenditureModalOpen, setIsExpenditureModalOpen] = useState(false);
  const [downloadingReport, setDownloadingReport] = useState(false);

  const applyDateFilter = (projects: Project[]) => {
    const now = new Date();
    let startDate: Date;
    
    switch (timeFilter) {
      case '7days':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30days':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90days':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'custom':
        startDate = dateRange.from;
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    return projects.filter(project => {
      const projectDate = new Date(project.startDate);
      const endDate = timeFilter === 'custom' ? dateRange.to : now;
      return projectDate >= startDate && projectDate <= endDate;
    });
  };

  const fetchReportData = async () => {
    try {
      const [projectsRes, summaryRes, expendituresRes] = await Promise.all([
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/projects`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/dashboard/summary`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/expenditures`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        })
      ]);

      const [allProjects, summary, allExpenditures] = await Promise.all([
        projectsRes.json(),
        summaryRes.json(),
        expendituresRes.json()
      ]);
      
      const projects = applyDateFilter(allProjects);
      setExpenditures(allExpenditures);

      const chartData = {
        completionTrend: [
          { month: 'Jan', completion: 15, target: 20 },
          { month: 'Feb', completion: 28, target: 35 },
          { month: 'Mar', completion: 42, target: 50 },
          { month: 'Apr', completion: 58, target: 65 },
          { month: 'May', completion: 71, target: 80 },
          { month: 'Jun', completion: 85, target: 90 }
        ],
        budgetUtilization: [
          { name: 'Spent', value: projects.reduce((sum: number, p: Project) => sum + p.spent, 0), color: '#3b82f6' },
          { name: 'Remaining', value: projects.reduce((sum: number, p: Project) => sum + (p.budget - p.spent), 0), color: '#e5e7eb' }
        ],
        projectStatus: [
          { status: 'On Track', count: projects.filter((p: Project) => p.delays === 0).length, color: '#10b981' },
          { status: 'Delayed', count: projects.filter((p: Project) => p.delays > 0).length, color: '#f59e0b' },
          { status: 'Completed', count: projects.filter((p: Project) => p.completion === 100).length, color: '#8b5cf6' }
        ],
        resourceData: [
          { resource: 'Workers', utilization: 85, efficiency: 92 },
          { resource: 'Machinery', utilization: 78, efficiency: 88 },
          { resource: 'Materials', utilization: 92, efficiency: 85 },
          { resource: 'Equipment', utilization: 74, efficiency: 90 }
        ]
      };

      const reportData: ReportData = {
        summary: {
          totalProjects: projects.length,
          onTimeProjects: projects.filter((p: Project) => p.delays === 0).length,
          delayedProjects: projects.filter((p: Project) => p.delays > 0).length,
          completedProjects: projects.filter((p: Project) => p.completion === 100).length,
          totalBudget: projects.reduce((sum: number, p: Project) => sum + p.budget, 0),
          totalSpent: projects.reduce((sum: number, p: Project) => sum + p.spent, 0),
          avgCompletion: Math.round(projects.reduce((sum: number, p: Project) => sum + p.completion, 0) / projects.length),
          avgResourceUtilization: summary.avgResourceUtilization || 85
        },
        projects,
        expenditures: allExpenditures,
        chartData
      };

      setReportData(reportData);
    } catch (error) {
      console.error('Error fetching report data:', error);
      toast.error('Failed to fetch report data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [timeFilter, selectedMonth, selectedYear, dateRange]);

  const handleQuickDateFilter = (filter: '7days' | '30days' | '90days' | 'custom') => {
    setTimeFilter(filter);
    if (filter !== 'custom') {
      const now = new Date();
      let startDate: Date;
      
      switch (filter) {
        case '7days':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30days':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90days':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
      }
      
      if (startDate) {
        setDateRange({ from: startDate, to: now });
      }
    }
  };

  const handleMonthYearFilter = () => {
    const year = parseInt(selectedYear);
    const month = parseInt(selectedMonth);
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);
    
    setDateRange({ from: startDate, to: endDate });
    setTimeFilter('custom');
  };

  const generateReport = async (format: 'pdf' | 'csv' | 'json' = 'pdf') => {
    if (!reportData) return;
    
    setDownloadingReport(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/reports/generate`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          format,
          projectId: selectedProject,
          startDate: dateRange.from.toISOString(),
          endDate: dateRange.to.toISOString(),
          reportType: selectedReportType
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      const reportInfo = await response.json();
      
      // Download the report
      const downloadResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-cea9412a/reports/download/${reportInfo.downloadUrl.split('/').pop()}`, {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` }
      });

      if (!downloadResponse.ok) {
        throw new Error('Failed to download report');
      }

      const blob = await downloadResponse.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = reportInfo.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(`${format.toUpperCase()} report downloaded successfully!`);
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    } finally {
      setDownloadingReport(false);
    }
  };

  const openExpenditureModal = (expenditure: ProjectExpenditure) => {
    setSelectedExpenditure(expenditure);
    setIsExpenditureModalOpen(true);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'materials': return <Package className="h-4 w-4" />;
      case 'labor': return <HardHat className="h-4 w-4" />;
      case 'equipment': return <Wrench className="h-4 w-4" />;
      case 'overhead': return <Building className="h-4 w-4" />;
      default: return <Receipt className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1e9) {
      return `₹${(amount / 1e9).toFixed(1)}B`;
    } else if (amount >= 1e6) {
      return `₹${(amount / 1e6).toFixed(1)}M`;
    } else if (amount >= 1e3) {
      return `₹${(amount / 1e3).toFixed(1)}K`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  if (loading || !reportData) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Reports & Analytics
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Generate comprehensive project reports with detailed expenditure analysis
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            onClick={() => generateReport('csv')}
            disabled={downloadingReport}
            variant="outline"
            size="sm"
          >
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            CSV
          </Button>
          <Button
            onClick={() => generateReport('json')}
            disabled={downloadingReport}
            variant="outline"
            size="sm"
          >
            <FileJson className="h-4 w-4 mr-2" />
            JSON
          </Button>
          <Button
            onClick={() => generateReport('pdf')}
            disabled={downloadingReport}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          >
            {downloadingReport ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Download Report
          </Button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                <span className="text-sm font-medium">Filters & Date Range:</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Select value={selectedReportType} onValueChange={setSelectedReportType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Report Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="summary">Summary Report</SelectItem>
                    <SelectItem value="detailed">Detailed Analysis</SelectItem>
                    <SelectItem value="financial">Financial Report</SelectItem>
                    <SelectItem value="expenditure">Expenditure Analysis</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedProject} onValueChange={setSelectedProject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Project" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Projects</SelectItem>
                    {reportData.projects.map(project => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger>
                    <SelectValue placeholder="Month" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">January</SelectItem>
                    <SelectItem value="1">February</SelectItem>
                    <SelectItem value="2">March</SelectItem>
                    <SelectItem value="3">April</SelectItem>
                    <SelectItem value="4">May</SelectItem>
                    <SelectItem value="5">June</SelectItem>
                    <SelectItem value="6">July</SelectItem>
                    <SelectItem value="7">August</SelectItem>
                    <SelectItem value="8">September</SelectItem>
                    <SelectItem value="9">October</SelectItem>
                    <SelectItem value="10">November</SelectItem>
                    <SelectItem value="11">December</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger>
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                    <SelectItem value="2022">2022</SelectItem>
                    <SelectItem value="2025">2025</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-slate-600 dark:text-slate-400 mr-2">Quick filters:</span>
                <Button
                  variant={timeFilter === '7days' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleQuickDateFilter('7days')}
                >
                  Last 7 Days
                </Button>
                <Button
                  variant={timeFilter === '30days' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleQuickDateFilter('30days')}
                >
                  Last 30 Days
                </Button>
                <Button
                  variant={timeFilter === '90days' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleQuickDateFilter('90days')}
                >
                  Last 90 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMonthYearFilter}
                >
                  Apply Month/Year
                </Button>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="text-slate-600 dark:text-slate-400">
                  <span>Period: </span>
                  <span className="font-medium">
                    {dateRange.from.toLocaleDateString()} - {dateRange.to.toLocaleDateString()}
                  </span>
                </div>
                <div className="text-slate-500">
                  Showing {reportData.projects.length} projects
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Projects</p>
                  <p className="text-3xl font-bold">{reportData.summary.totalProjects}</p>
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                    {reportData.summary.completedProjects} completed
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                  <BarChart3 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Budget Utilization</p>
                  <p className="text-3xl font-bold">
                    {((reportData.summary.totalSpent / reportData.summary.totalBudget) * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {formatCurrency(reportData.summary.totalSpent)} spent
                  </p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                  <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Avg. Completion</p>
                  <p className="text-3xl font-bold">{reportData.summary.avgCompletion}%</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                    Across all projects
                  </p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                  <Target className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">On-Time Rate</p>
                  <p className="text-3xl font-bold">
                    {((reportData.summary.onTimeProjects / reportData.summary.totalProjects) * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                    {reportData.summary.delayedProjects} delayed
                  </p>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-full">
                  <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Expenditure Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Receipt className="h-5 w-5 text-blue-500" />
              <span>Project Expenditure Analysis</span>
            </CardTitle>
            <CardDescription>Click on expenditure amounts to view detailed breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Total Spent</TableHead>
                    <TableHead>Materials</TableHead>
                    <TableHead>Labor</TableHead>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Overhead</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenditures.map((expenditure) => (
                    <TableRow key={expenditure.id} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                      <TableCell className="font-medium">{expenditure.projectName}</TableCell>
                      <TableCell>
                        <Button
                          variant="link"
                          className="p-0 h-auto text-blue-600 hover:text-blue-800 font-semibold"
                          onClick={() => openExpenditureModal(expenditure)}
                        >
                          {formatCurrency(expenditure.totalAmount)}
                          <ExternalLink className="h-3 w-3 ml-1" />
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Package className="h-4 w-4 text-amber-500" />
                          <span>{formatCurrency(expenditure.categories.materials.amount)}</span>
                          <Badge variant="outline" className="text-xs">
                            {expenditure.categories.materials.percentage}%
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <HardHat className="h-4 w-4 text-blue-500" />
                          <span>{formatCurrency(expenditure.categories.labor.amount)}</span>
                          <Badge variant="outline" className="text-xs">
                            {expenditure.categories.labor.percentage}%
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Wrench className="h-4 w-4 text-purple-500" />
                          <span>{formatCurrency(expenditure.categories.equipment.amount)}</span>
                          <Badge variant="outline" className="text-xs">
                            {expenditure.categories.equipment.percentage}%
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Building className="h-4 w-4 text-green-500" />
                          <span>{formatCurrency(expenditure.categories.overhead.amount)}</span>
                          <Badge variant="outline" className="text-xs">
                            {expenditure.categories.overhead.percentage}%
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openExpenditureModal(expenditure)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                <span>Completion Trend</span>
              </CardTitle>
              <CardDescription>Progress vs target over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={reportData.chartData.completionTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="completion" 
                      stroke="#3b82f6" 
                      fill="#3b82f6" 
                      fillOpacity={0.6}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="target" 
                      stroke="#10b981" 
                      fill="#10b981" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <PieChart className="h-5 w-5 text-green-500" />
                <span>Budget Distribution</span>
              </CardTitle>
              <CardDescription>Total budget utilization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={reportData.chartData.budgetUtilization}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      startAngle={90}
                      endAngle={450}
                    >
                      {reportData.chartData.budgetUtilization.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [formatCurrency(value), 'Amount']} />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Project Status and Resource Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-purple-500" />
                <span>Project Status Distribution</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportData.chartData.projectStatus}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="status" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
        >
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-orange-500" />
                <span>Resource Performance</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportData.chartData.resourceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="resource" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="utilization" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="efficiency" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Expenditure Detail Modal */}
      <Dialog open={isExpenditureModalOpen} onOpenChange={setIsExpenditureModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Receipt className="h-5 w-5" />
              <span>Detailed Expenditure Breakdown</span>
            </DialogTitle>
            <DialogDescription>
              {selectedExpenditure?.projectName} - Complete financial summary
            </DialogDescription>
          </DialogHeader>
          
          {selectedExpenditure && (
            <div className="space-y-6">
              {/* Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Total Amount</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency(selectedExpenditure.totalAmount)}
                  </p>
                </div>
                <div className="text-center p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Materials</p>
                  <p className="text-xl font-bold text-amber-600">
                    {selectedExpenditure.categories.materials.percentage}%
                  </p>
                </div>
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Labor</p>
                  <p className="text-xl font-bold text-green-600">
                    {selectedExpenditure.categories.labor.percentage}%
                  </p>
                </div>
                <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Equipment</p>
                  <p className="text-xl font-bold text-purple-600">
                    {selectedExpenditure.categories.equipment.percentage}%
                  </p>
                </div>
              </div>

              <Tabs defaultValue="categories" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="categories">Category Breakdown</TabsTrigger>
                  <TabsTrigger value="timeline">Spending Timeline</TabsTrigger>
                </TabsList>
                
                <TabsContent value="categories" className="space-y-4">
                  {Object.entries(selectedExpenditure.categories).map(([category, data]) => (
                    <Card key={category}>
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center justify-between text-base">
                          <div className="flex items-center space-x-2">
                            {getCategoryIcon(category)}
                            <span className="capitalize">{category}</span>
                          </div>
                          <div className="text-right">
                            <div className="font-bold">{formatCurrency(data.amount)}</div>
                            <div className="text-sm text-slate-500">{data.percentage}% of total</div>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {data.items.map((item, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                              <div>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-sm text-slate-500">
                                  {item.vendor} • {new Date(item.date).toLocaleDateString()}
                                </p>
                                <p className="text-xs text-slate-400">Invoice: {item.invoiceId}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold">{formatCurrency(item.amount)}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>
                
                <TabsContent value="timeline">
                  <Card>
                    <CardHeader>
                      <CardTitle>Monthly Spending Pattern</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={selectedExpenditure.timeline}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis tickFormatter={(value) => formatCurrency(value)} />
                            <Tooltip 
                              formatter={(value: number) => [formatCurrency(value), 'Amount']}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="amount" 
                              stroke="#3b82f6" 
                              fill="#3b82f6" 
                              fillOpacity={0.6}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="cumulative" 
                              stroke="#10b981" 
                              strokeWidth={2}
                              dot={{ fill: '#10b981' }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      
                      <div className="mt-4 space-y-2">
                        {selectedExpenditure.timeline.slice(-6).map((month, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800 rounded">
                            <span className="font-medium">{month.month}</span>
                            <div className="text-right">
                              <div className="font-bold">{formatCurrency(month.amount)}</div>
                              <div className="text-sm text-slate-500">
                                Cumulative: {formatCurrency(month.cumulative)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};