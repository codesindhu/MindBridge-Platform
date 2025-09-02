import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ChatBubbleLeftRightIcon,
  HeartIcon,
  ChartBarIcon,
  CalendarIcon,
  UsersIcon,
  TrophyIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import toast from 'react-hot-toast';

import { useAuthStore } from '@/store/authStore';
import { useMoodStore } from '@/store/moodStore';
import { useChatStore } from '@/store/chatStore';
import { useAnalyticsStore } from '@/store/analyticsStore';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import MoodTracker from '@/components/mood/MoodTracker';
import MoodChart from '@/components/mood/MoodChart';
import AnalyticsCards from './AnalyticsCards';
import CrisisAlerts from './CrisisAlerts';

const UserDashboard = ({ className }) => {
  const { user } = useAuthStore();
  const { 
    todaysMood, 
    weeklyAverage, 
    moodStreak,
    fetchTodaysMood,
    fetchWeeklyStats 
  } = useMoodStore();
  
  const { 
    userChats, 
    recentChats,
    fetchUserChats 
  } = useChatStore();
  
  const { 
    userStats, 
    fetchUserStats 
  } = useAnalyticsStore();

  const [showMoodTracker, setShowMoodTracker] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        await Promise.all([
          fetchTodaysMood(),
          fetchWeeklyStats(),
          fetchUserChats(),
          fetchUserStats(),
        ]);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
        toast.error('Failed to load some dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, [fetchTodaysMood, fetchWeeklyStats, fetchUserChats, fetchUserStats]);

  const handleMoodSubmitted = () => {
    setShowMoodTracker(false);
    toast.success('Great job tracking your mood! 🎉');
  };

  const getTrustScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getStreakIcon = (days) => {
    if (days >= 30) return '🔥';
    if (days >= 14) return '⭐';
    if (days >= 7) return '👍';
    return '🌟';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" text="Loading your dashboard..." />
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {user?.username}! 👋
              </h1>
              <p className="text-gray-600">
                {format(new Date(), 'EEEE, MMMM d, yyyy')} • Here's your mental wellness overview
              </p>
            </div>
            
            {/* Trust Score Badge */}
            <div className={`px-4 py-2 rounded-full font-medium ${getTrustScoreColor(user?.trustScore || 0)}`}>
              Trust Score: {user?.trustScore || 0}/100
            </div>
          </div>
        </motion.div>

        {/* Crisis Alert */}
        <CrisisAlerts />

        {/* Quick Stats Cards */}
        <AnalyticsCards 
          userStats={userStats}
          className="mb-8"
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Today's Mood */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-red-500 rounded-lg flex items-center justify-center">
                    <HeartIcon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Today's Mood</h2>
                    <p className="text-sm text-gray-600">How are you feeling today?</p>
                  </div>
                </div>
                
                {todaysMood && (
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary-600 mb-1">
                      {todaysMood.moodScore}/10
                    </div>
                    <div className="text-sm text-gray-600">
                      {todaysMood.emotions?.slice(0, 2).join(', ')}
                      {todaysMood.emotions?.length > 2 && '...'}
                    </div>
                  </div>
                )}
              </div>

              {todaysMood ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        Mood logged for today ✓
                      </p>
                      <p className="text-sm text-gray-600">
                        Last updated: {format(new Date(todaysMood.updatedAt), 'HH:mm')}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowMoodTracker(true)}
                    >
                      Update
                    </Button>
                  </div>
                  
                  {todaysMood.notes && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700 leading-relaxed">
                        "{todaysMood.notes}"
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HeartIcon className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Haven't tracked your mood today
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Take a moment to check in with yourself
                  </p>
                  <Button
                    variant="primary"
                    onClick={() => setShowMoodTracker(true)}
                    leftIcon={<PlusIcon className="w-4 h-4" />}
                  >
                    Track Mood
                  </Button>
                </div>
              )}
            </motion.div>

            {/* Mood Trends Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <MoodChart timeRange="7d" showTrend={true} />
            </motion.div>

            {/* Recent Chat Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <ChatBubbleLeftRightIcon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Support Chats</h2>
                    <p className="text-sm text-gray-600">Your recent conversations</p>
                  </div>
                </div>
                <Link to="/chat">
                  <Button variant="ghost" size="sm">
                    View All
                    <ArrowRightIcon className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>

              {recentChats && recentChats.length > 0 ? (
                <div className="space-y-3">
                  {recentChats.slice(0, 3).map((chat) => (
                    <Link
                      key={chat.roomId}
                      to={`/chat/${chat.roomId}`}
                      className="block p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-all duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {chat.topic || 'General Support'}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {chat.lastMessage?.content?.substring(0, 60)}...
                          </p>
                        </div>
                        <div className="text-right">
                          <div className={`w-3 h-3 rounded-full ${
                            chat.status === 'active' ? 'bg-green-400' : 'bg-gray-400'
                          }`} />
                          <p className="text-xs text-gray-500 mt-1">
                            {format(new Date(chat.updatedAt), 'MMM d')}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ChatBubbleLeftRightIcon className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No recent chats
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Connect with peer supporters when you need someone to talk to
                  </p>
                  <Link to="/chat/new">
                    <Button variant="primary">
                      Start Your First Chat
                    </Button>
                  </Link>
                </div>
              )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Mood Streak */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="text-center">
                <div className="text-4xl mb-2">
                  {getStreakIcon(moodStreak || 0)}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  {moodStreak || 0} Days
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Mood tracking streak
                </p>
                
                {weeklyAverage && (
                  <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-900">
                      This week's average: {weeklyAverage.toFixed(1)}/10
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <Link to="/chat/new" className="block">
                  <Button variant="ghost" fullWidth className="justify-start">
                    <ChatBubbleLeftRightIcon className="w-5 h-5 mr-3" />
                    Start New Chat
                  </Button>
                </Link>
                
                <Button
                  variant="ghost"
                  fullWidth
                  className="justify-start"
                  onClick={() => setShowMoodTracker(true)}
                >
                  <HeartIcon className="w-5 h-5 mr-3" />
                  Track Mood
                </Button>
                
                <Link to="/resources" className="block">
                  <Button variant="ghost" fullWidth className="justify-start">
                    <TrophyIcon className="w-5 h-5 mr-3" />
                    View Resources
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Community Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg flex items-center justify-center">
                  <UsersIcon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Community Impact
                </h3>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Sessions Given</span>
                  <span className="font-semibold text-gray-900">
                    {userStats?.supportSessionsGiven || 0}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">People Helped</span>
                  <span className="font-semibold text-gray-900">
                    {userStats?.peopleHelped || 0}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Helpful Votes</span>
                  <span className="font-semibold text-gray-900">
                    {userStats?.helpfulVotes || 0}
                  </span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <Link to="/profile" className="text-sm text-primary-600 hover:text-primary-700">
                  View full profile →
                </Link>
              </div>
            </motion.div>

            {/* Emergency Resources */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl border border-red-200 p-6"
            >
              <div className="flex items-center space-x-3 mb-3">
                <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
                <h3 className="text-lg font-semibold text-red-900">
                  Need Help Now?
                </h3>
              </div>
              
              <p className="text-sm text-red-800 mb-4">
                If you're having thoughts of self-harm or suicide, reach out immediately.
              </p>
              
              <div className="space-y-2 text-sm text-red-800">
                <p><strong>Crisis Text Line:</strong> Text HOME to 741741</p>
                <p><strong>National Suicide Prevention Lifeline:</strong> 988</p>
                <p><strong>Emergency:</strong> 911</p>
              </div>
              
              <Link to="/crisis" className="block mt-4">
                <Button variant="danger" size="sm" fullWidth>
                  Get Crisis Support
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mood Tracker Modal */}
      {showMoodTracker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  {todaysMood ? 'Update Today\'s Mood' : 'Track Your Mood'}
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowMoodTracker(false)}
                >
                  ✕
                </Button>
              </div>
              <MoodTracker 
                onMoodSubmitted={handleMoodSubmitted}
                showHistory={false}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
