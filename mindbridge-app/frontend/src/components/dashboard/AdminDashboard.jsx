import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  UsersIcon,
  ChatBubbleLeftRightIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  ClockIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  ServerIcon,
  DatabaseIcon
} from '@heroicons/react/24/outline';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

import { useAnalyticsStore } from '@/store/analyticsStore';
import { useAuthStore } from '@/store/authStore';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import CrisisAlerts from './CrisisAlerts';
import AnalyticsCards from './AnalyticsCards';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = ({ className }) => {
  const { user } = useAuthStore();
  const { 
    platformStats,
    crisisStats,
    engagementStats,
    userGrowthData,
    isLoading,
    fetchPlatformAnalytics,
    fetchCrisisAnalytics,
    fetchEngagementAnalytics
  } = useAnalyticsStore();

  const [timeRange, setTimeRange] = useState('7d');
  const [selectedMetric, setSelectedMetric] = useState('overview');

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        await Promise.all([
          fetchPlatformAnalytics(timeRange),
          fetchCrisisAnalytics(timeRange),
          fetchEngagementAnalytics(timeRange),
        ]);
      } catch (error) {
        console.error('Failed to load analytics:', error);
      }
    };

    loadAnalytics();
  }, [timeRange, fetchPlatformAnalytics, fetchCrisisAnalytics, fetchEngagementAnalytics]);

  // User Growth Chart Data
  const userGrowthChartData = {
    labels: userGrowthData?.labels || [],
    datasets: [
      {
        label: 'New Users',
        data: userGrowthData?.newUsers || [],
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Active Users',
        data: userGrowthData?.activeUsers || [],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  // Crisis Trends Chart Data
  const crisisChartData = {
    labels: crisisStats?.timeline?.labels || [],
    datasets: [
      {
        label: 'Crisis Alerts',
        data: crisisStats?.timeline?.data || [],
        backgroundColor: [
          '#fee2e2', '#fef3c7', '#fecaca', '#fed7d7'
        ],
        borderColor: [
          '#ef4444', '#f59e0b', '#ef4444', '#f56565'
        ],
        borderWidth: 2,
      },
    ],
  };

  // User Engagement Pie Chart
  const engagementChartData = {
    labels: ['Active', 'Inactive', 'New'],
    datasets: [
      {
        data: [
          engagementStats?.activeUsers || 0,
          engagementStats?.inactiveUsers || 0,
          engagementStats?.newUsers || 0,
        ],
        backgroundColor: [
          '#10b981',
          '#ef4444',
          '#667eea',
        ],
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const StatCard = ({ title, value, change, icon: Icon, trend, color = 'blue' }) => {
    const colorClasses = {
      blue: 'from-blue-500 to-blue-600',
      green: 'from-green-500 to-green-600',
      red: 'from-red-500 to-red-600',
      yellow: 'from-yellow-500 to-yellow-600',
      purple: 'from-purple-500 to-purple-600',
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-lg p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            {change && (
              <div className={`flex items-center mt-2 text-sm ${
                trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {trend === 'up' && <TrendingUpIcon className="w-4 h-4 mr-1" />}
                {trend === 'down' && <TrendingDownIcon className="w-4 h-4 mr-1" />}
                <span>{change}% vs last period</span>
              </div>
            )}
          </div>
          <div className={`w-12 h-12 bg-gradient-to-br ${colorClasses[color]} rounded-lg flex items-center justify-center`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </motion.div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" text="Loading analytics..." />
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Admin Dashboard
              </h1>
              <p className="text-gray-600">
                Platform analytics and management overview
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
              
              <Button
                variant="primary"
                onClick={() => window.location.reload()}
              >
                Refresh Data
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Crisis Alerts */}
        <CrisisAlerts showAdminView={true} className="mb-8" />

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={platformStats?.totalUsers?.toLocaleString() || '0'}
            change={platformStats?.userGrowth}
            trend={platformStats?.userGrowth > 0 ? 'up' : 'down'}
            icon={UsersIcon}
            color="blue"
          />
          
          <StatCard
            title="Active Chats"
            value={platformStats?.activeChats?.toLocaleString() || '0'}
            change={platformStats?.chatGrowth}
            trend={platformStats?.chatGrowth > 0 ? 'up' : 'down'}
            icon={ChatBubbleLeftRightIcon}
            color="green"
          />
          
          <StatCard
            title="Crisis Alerts"
            value={crisisStats?.totalAlerts?.toLocaleString() || '0'}
            change={crisisStats?.alertGrowth}
            trend={crisisStats?.alertGrowth > 0 ? 'up' : 'down'}
            icon={ExclamationTriangleIcon}
            color="red"
          />
          
          <StatCard
            title="Resolution Rate"
            value={`${crisisStats?.resolutionRate || 0}%`}
            change={crisisStats?.resolutionImprovement}
            trend={crisisStats?.resolutionImprovement > 0 ? 'up' : 'down'}
            icon={ShieldCheckIcon}
            color="purple"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          {/* User Growth Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">User Growth</h2>
              <div className="text-sm text-gray-600">
                {timeRange === '7d' ? 'Last 7 days' : 
                 timeRange === '30d' ? 'Last 30 days' : 'Last 90 days'}
              </div>
            </div>
            <div style={{ height: '300px' }}>
              <Line data={userGrowthChartData} options={chartOptions} />
            </div>
          </motion.div>

          {/* Crisis Trends Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Crisis Trends</h2>
              <div className="text-sm text-gray-600">
                By severity level
              </div>
            </div>
            <div style={{ height: '300px' }}>
              <Bar data={crisisChartData} options={chartOptions} />
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* User Engagement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-6">User Engagement</h2>
            <div style={{ height: '250px' }}>
              <Doughnut 
                data={engagementChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                    },
                  },
                }}
              />
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
            <div className="space-y-4">
              {platformStats?.recentActivity?.slice(0, 5).map((activity, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === 'user_joined' ? 'bg-green-500' :
                    activity.type === 'crisis_alert' ? 'bg-red-500' :
                    'bg-blue-500'
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.description}
                    </p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(activity.timestamp), 'MMM d, HH:mm')}
                    </p>
                  </div>
                </div>
              )) || (
                <div className="text-center py-4 text-gray-500">
                  No recent activity
                </div>
              )}
            </div>
          </motion.div>

          {/* System Health */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-6">System Health</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Server Status</span>
                <span className="flex items-center text-sm text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                  Online
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Database</span>
                <span className="flex items-center text-sm text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                  Connected
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Crisis Detection</span>
                <span className="flex items-center text-sm text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                  Active
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Email Service</span>
                <span className="flex items-center text-sm text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                  Operational
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Response Time</span>
                <span className="text-sm text-gray-900 font-medium">
                  {platformStats?.averageResponseTime || '0'}ms
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Uptime</span>
                <span className="text-sm text-gray-900 font-medium">
                  99.9%
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-white rounded-xl shadow-lg p-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              variant="ghost"
              fullWidth
              className="justify-start"
              onClick={() => window.open('/admin/users', '_blank')}
            >
              <UsersIcon className="w-5 h-5 mr-3" />
              Manage Users
            </Button>
            
            <Button
              variant="ghost"
              fullWidth
              className="justify-start"
              onClick={() => window.open('/admin/reports', '_blank')}
            >
              <ChartBarIcon className="w-5 h-5 mr-3" />
              Generate Reports
            </Button>
            
            <Button
              variant="ghost" 
              fullWidth
              className="justify-start"
              onClick={() => window.open('/admin/settings', '_blank')}
            >
              <Cog6ToothIcon className="w-5 h-5 mr-3" />
              System Settings
            </Button>
            
            <Button
              variant="ghost"
              fullWidth
              className="justify-start"
              onClick={() => window.open('/admin/logs', '_blank')}
            >
              <DocumentTextIcon className="w-5 h-5 mr-3" />
              View Logs
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
