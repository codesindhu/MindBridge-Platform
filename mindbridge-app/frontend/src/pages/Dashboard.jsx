import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';

import { useAuth } from '@/hooks/useAuth';
import { useRequireAuth } from '@/hooks/useAuth';
import UserDashboard from '@/components/dashboard/UserDashboard';
import AdminDashboard from '@/components/dashboard/AdminDashboard';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const Dashboard = () => {
  const { user, isLoading, hasRole } = useAuth();
  const { isAuthenticated } = useRequireAuth('/login');
  
  const [dashboardType, setDashboardType] = useState('user');

  useEffect(() => {
    if (user) {
      // Determine which dashboard to show based on user role
      if (hasRole(['admin', 'super_admin'])) {
        setDashboardType('admin');
      } else if (hasRole('moderator')) {
        setDashboardType('moderator');
      } else {
        setDashboardType('user');
      }
    }
  }, [user, hasRole]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <LoadingSpinner size="xl" text="Loading your dashboard..." />
      </div>
    );
  }

  const getDashboardTitle = () => {
    switch (dashboardType) {
      case 'admin':
        return 'Admin Dashboard - MindBridge';
      case 'moderator':
        return 'Moderator Dashboard - MindBridge';
      default:
        return 'Dashboard - MindBridge';
    }
  };

  const getDashboardDescription = () => {
    switch (dashboardType) {
      case 'admin':
        return 'Administrative overview of the MindBridge platform with analytics, user management, and system monitoring.';
      case 'moderator':
        return 'Moderation tools and community management dashboard for MindBridge platform oversight.';
      default:
        return 'Your personal mental health dashboard with mood tracking, peer support, and wellness insights.';
    }
  };

  return (
    <>
      <Helmet>
        <title>{getDashboardTitle()}</title>
        <meta name="description" content={getDashboardDescription()} />
      </Helmet>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {/* Render appropriate dashboard based on user role */}
        {dashboardType === 'admin' ? (
          <AdminDashboard />
        ) : dashboardType === 'moderator' ? (
          <ModeratorDashboard />
        ) : (
          <UserDashboard />
        )}
      </motion.div>
    </>
  );
};

// Moderator Dashboard Component (simplified version of AdminDashboard)
const ModeratorDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Moderator Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Welcome back, {user?.username}! Here's your community moderation overview.
          </p>
        </motion.div>

        {/* Crisis Alerts Component */}
        <div className="mb-8">
          <CrisisAlerts showAdminView={true} />
        </div>

        {/* Moderation Tools */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Recent Reports */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Recent Reports
            </h2>
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No new reports to review
            </div>
          </motion.div>

          {/* Active Monitoring */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Active Monitoring
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">Active Chats</span>
                <span className="font-semibold text-gray-900 dark:text-white">24</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">Flagged Messages</span>
                <span className="font-semibold text-gray-900 dark:text-white">3</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">Users Online</span>
                <span className="font-semibold text-gray-900 dark:text-white">156</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
