import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UsersIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  ServerIcon,
  BellIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '@/hooks/useAuth';
import AdminDashboard from '@/components/dashboard/AdminDashboard';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';

const Admin = () => {
  const { user, isAuthenticated, isLoading, isAdmin } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [systemStats, setSystemStats] = useState(null);

  // Redirect if not admin
  if (!isLoading && (!isAuthenticated || !isAdmin())) {
    return <Navigate to="/dashboard" replace />;
  }

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <LoadingSpinner size="xl" text="Checking authorization..." />
      </div>
    );
  }

  const adminViews = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: ChartBarIcon,
      description: 'Overview and analytics',
    },
    {
      id: 'users',
      name: 'User Management',
      icon: UsersIcon,
      description: 'Manage users and permissions',
    },
    {
      id: 'crisis',
      name: 'Crisis Management',
      icon: ExclamationTriangleIcon,
      description: 'Monitor and respond to crises',
    },
    {
      id: 'system',
      name: 'System Health',
      icon: ServerIcon,
      description: 'Server status and monitoring',
    },
    {
      id: 'reports',
      name: 'Reports',
      icon: DocumentTextIcon,
      description: 'Generate system reports',
    },
    {
      id: 'settings',
      name: 'Settings',
      icon: Cog6ToothIcon,
      description: 'Platform configuration',
    },
  ];

  const UserManagement = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">User Management</h2>
        
        {/* User Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-600">1,234</div>
            <div className="text-sm text-blue-700">Total Users</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600">892</div>
            <div className="text-sm text-green-700">Active Users</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-yellow-600">23</div>
            <div className="text-sm text-yellow-700">Flagged Users</div>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-red-600">5</div>
            <div className="text-sm text-red-700">Suspended Users</div>
          </div>
        </div>

        {/* User Actions */}
        <div className="flex space-x-4 mb-6">
          <Button variant="primary">Add New User</Button>
          <Button variant="ghost">Export Users</Button>
          <Button variant="ghost">Bulk Actions</Button>
        </div>

        {/* User Table Placeholder */}
        <div className="border border-gray-200 rounded-lg p-8 text-center">
          <UsersIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">User Management Interface</h3>
          <p className="text-gray-600">
            This section would contain a comprehensive user management interface with search, filters, and user actions.
          </p>
        </div>
      </div>
    </div>
  );

  const CrisisManagement = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Crisis Management</h2>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-red-600 font-medium">3 Active Alerts</span>
          </div>
        </div>

        {/* Crisis Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-red-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-red-600">3</div>
            <div className="text-sm text-red-700">Active Alerts</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-yellow-600">12</div>
            <div className="text-sm text-yellow-700">Today's Alerts</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600">87%</div>
            <div className="text-sm text-green-700">Resolution Rate</div>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-600">2.3m</div>
            <div className="text-sm text-blue-700">Avg Response Time</div>
          </div>
        </div>

        {/* Crisis Interface Placeholder */}
        <div className="border border-red-200 rounded-lg p-8 text-center bg-red-50">
          <ExclamationTriangleIcon className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-red-900 mb-2">Crisis Response Center</h3>
          <p className="text-red-700">
            Real-time crisis monitoring, alert management, and response coordination interface.
          </p>
        </div>
      </div>
    </div>
  );

  const SystemHealth = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">System Health</h2>

        {/* System Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="border border-green-200 rounded-lg p-4 bg-green-50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-green-800">Server Status</span>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <div className="text-2xl font-bold text-green-600">Online</div>
            <div className="text-sm text-green-700">99.9% uptime</div>
          </div>

          <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-800">Database</span>
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
            <div className="text-2xl font-bold text-blue-600">Healthy</div>
            <div className="text-sm text-blue-700">234ms response</div>
          </div>

          <div className="border border-purple-200 rounded-lg p-4 bg-purple-50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-purple-800">API Status</span>
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            </div>
            <div className="text-2xl font-bold text-purple-600">Active</div>
            <div className="text-sm text-purple-700">1,234 requests/min</div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="border border-gray-200 rounded-lg p-8 text-center">
          <ServerIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">System Monitoring</h3>
          <p className="text-gray-600">
            Comprehensive system health monitoring with real-time metrics and alerts.
          </p>
        </div>
      </div>
    </div>
  );

  const Reports = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">System Reports</h2>

        {/* Report Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="border border-gray-200 rounded-lg p-6 hover:border-primary-300 cursor-pointer transition-colors">
            <ChartBarIcon className="w-8 h-8 text-primary-600 mb-3" />
            <h3 className="font-medium text-gray-900 mb-2">User Analytics</h3>
            <p className="text-sm text-gray-600">User growth, engagement, and behavior reports</p>
          </div>

          <div className="border border-gray-200 rounded-lg p-6 hover:border-primary-300 cursor-pointer transition-colors">
            <ExclamationTriangleIcon className="w-8 h-8 text-red-600 mb-3" />
            <h3 className="font-medium text-gray-900 mb-2">Crisis Reports</h3>
            <p className="text-sm text-gray-600">Crisis alerts, response times, and outcomes</p>
          </div>

          <div className="border border-gray-200 rounded-lg p-6 hover:border-primary-300 cursor-pointer transition-colors">
            <ServerIcon className="w-8 h-8 text-green-600 mb-3" />
            <h3 className="font-medium text-gray-900 mb-2">System Performance</h3>
            <p className="text-sm text-gray-600">Server metrics, uptime, and performance data</p>
          </div>
        </div>

        <div className="flex space-x-4">
          <Button variant="primary">Generate Report</Button>
          <Button variant="ghost">Schedule Report</Button>
          <Button variant="ghost">Export Data</Button>
        </div>
      </div>
    </div>
  );

  const Settings = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Platform Settings</h2>

        {/* Settings Categories */}
        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">General Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">Maintenance Mode</label>
                  <p className="text-sm text-gray-500">Put the platform in maintenance mode</p>
                </div>
                <input type="checkbox" className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500" />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">User Registration</label>
                  <p className="text-sm text-gray-500">Allow new user registrations</p>
                </div>
                <input type="checkbox" defaultChecked className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500" />
              </div>
            </div>
          </div>

          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Crisis Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">Auto Crisis Detection</label>
                  <p className="text-sm text-gray-500">Automatically detect crisis situations</p>
                </div>
                <input type="checkbox" defaultChecked className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'users':
        return <UserManagement />;
      case 'crisis':
        return <CrisisManagement />;
      case 'system':
        return <SystemHealth />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <Helmet>
        <title>Admin Panel | MindBridge</title>
        <meta name="description" content="MindBridge platform administration and management" />
      </Helmet>

      <div className="flex">
        {/* Admin Sidebar */}
        <div className="w-64 bg-white shadow-lg min-h-screen">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                <ShieldCheckIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-gray-900">Admin Panel</h2>
                <p className="text-xs text-gray-600">MindBridge Management</p>
              </div>
            </div>
          </div>

          <nav className="p-4 space-y-2">
            {adminViews.map((view) => (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors duration-200 ${
                  activeView === view.id
                    ? 'bg-primary-100 text-primary-700 border border-primary-200'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <view.icon className="w-5 h-5" />
                <div>
                  <div className="font-medium">{view.name}</div>
                  <div className="text-xs opacity-75">{view.description}</div>
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Top Bar */}
          <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                  {adminViews.find(v => v.id === activeView)?.name || 'Dashboard'}
                </h1>
                <p className="text-gray-600">
                  {adminViews.find(v => v.id === activeView)?.description}
                </p>
              </div>
              
              <div className="flex items-center space-x-4">
                <button className="p-2 text-gray-600 hover:text-gray-900 relative">
                  <BellIcon className="w-6 h-6" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
                </button>
                
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>System Healthy</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderActiveView()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
