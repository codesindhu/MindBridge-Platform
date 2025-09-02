import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { 
  HeartIcon,
  ChartBarIcon,
  CalendarIcon,
  TrophyIcon,
  ArrowLeftIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '@/hooks/useAuth';
import { useMoodData, useMoodTracker, useMoodInsights } from '@/hooks/useMoodData';
import { useRequireAuth } from '@/hooks/useAuth';
import MoodTracker from '@/components/mood/MoodTracker';
import MoodChart from '@/components/mood/MoodChart';
import MoodHistory from '@/components/mood/MoodHistory';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const MoodTracking = () => {
  const { user } = useAuth();
  const { isAuthenticated } = useRequireAuth('/login');
  const { 
    moodEntries, 
    analytics, 
    isLoading,
    hasEntries 
  } = useMoodData();
  
  const { 
    todaysMood, 
    hasTrackedToday,
    weeklyAverage,
    currentStreak 
  } = useMoodTracker();

  const { insights } = useMoodInsights();

  const [activeTab, setActiveTab] = useState('track');
  const [showMoodTracker, setShowMoodTracker] = useState(false);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    // Auto-open mood tracker if not tracked today
    if (!isLoading && !hasTrackedToday && activeTab === 'track') {
      setShowMoodTracker(true);
    }
  }, [isLoading, hasTrackedToday, activeTab]);

  const handleMoodSubmitted = () => {
    setShowMoodTracker(false);
  };

  const tabs = [
    { 
      id: 'track', 
      label: 'Track Mood', 
      icon: HeartIcon,
      description: 'Log your current mood and emotions'
    },
    { 
      id: 'trends', 
      label: 'Trends', 
      icon: ChartBarIcon,
      description: 'View your mood patterns over time'
    },
    { 
      id: 'history', 
      label: 'History', 
      icon: CalendarIcon,
      description: 'Browse your past mood entries'
    },
    { 
      id: 'insights', 
      label: 'Insights', 
      icon: TrophyIcon,
      description: 'Personalized recommendations and achievements'
    }
  ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Mood Tracking - MindBridge</title>
        <meta name="description" content="Track your mood, analyze patterns, and gain insights into your mental wellness journey with MindBridge's intelligent mood tracking system." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  Mood Tracking
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                  Monitor your emotional wellness and discover patterns in your mental health journey
                </p>
              </div>
              
              {/* Quick Actions */}
              <div className="hidden sm:flex items-center space-x-3">
                {hasTrackedToday ? (
                  <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
                    <HeartIcon className="w-5 h-5" />
                    <span className="text-sm font-medium">Tracked today ✓</span>
                  </div>
                ) : (
                  <Button
                    onClick={() => setShowMoodTracker(true)}
                    leftIcon={<PlusIcon className="w-4 h-4" />}
                  >
                    Track Mood
                  </Button>
                )}
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          {hasEntries && analytics && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
            >
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                    <HeartIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {analytics.averageMood}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Average Mood
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                    <TrophyIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {currentStreak}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Day Streak
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                    <CalendarIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {analytics.totalEntries}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Total Entries
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                    <ChartBarIcon className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {analytics.trendDirection === 'improving' ? '📈' : 
                       analytics.trendDirection === 'declining' ? '📉' : '➡️'}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                      {analytics.trendDirection}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="-mb-px flex space-x-8 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <tab.icon className={`mr-2 w-5 h-5 ${
                      activeTab === tab.id 
                        ? 'text-primary-500 dark:text-primary-400' 
                        : 'text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300'
                    }`} />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </motion.div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'track' && (
                <div className="space-y-8">
                  {!showMoodTracker && hasTrackedToday ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                      <div className="text-center">
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                          <HeartIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                          Mood Tracked Today! 🎉
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">
                          You've already logged your mood for today. Great job keeping up with your wellness journey!
                        </p>
                        <Button
                          onClick={() => setShowMoodTracker(true)}
                          variant="ghost"
                        >
                          Update Today's Mood
                        </Button>
                      </div>
                    </div>
                  ) : showMoodTracker ? (
                    <MoodTracker 
                      onMoodSubmitted={handleMoodSubmitted}
                      showHistory={false}
                    />
                  ) : (
                    <MoodTracker 
                      onMoodSubmitted={handleMoodSubmitted}
                    />
                  )}
                </div>
              )}

              {activeTab === 'trends' && (
                <div className="space-y-8">
                  {/* Time Range Selector */}
                  <div className="flex justify-end">
                    <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1">
                      {[
                        { value: '7d', label: '7 days' },
                        { value: '30d', label: '30 days' },
                        { value: '90d', label: '3 months' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setTimeRange(option.value)}
                          className={`px-3 py-1 rounded-md text-sm font-medium transition-colors duration-200 ${
                            timeRange === option.value
                              ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <MoodChart 
                    timeRange={timeRange}
                    showTrend={true}
                    showAverage={true}
                  />
                </div>
              )}

              {activeTab === 'history' && (
                <MoodHistory />
              )}

              {activeTab === 'insights' && (
                <div className="space-y-8">
                  
                  {/* Insights Cards */}
                  {insights.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {insights.map((insight, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className={`p-6 rounded-xl border-l-4 ${
                            insight.type === 'achievement' ? 'bg-green-50 dark:bg-green-900/10 border-l-green-500' :
                            insight.type === 'positive' ? 'bg-blue-50 dark:bg-blue-900/10 border-l-blue-500' :
                            insight.type === 'concern' ? 'bg-red-50 dark:bg-red-900/10 border-l-red-500' :
                            'bg-yellow-50 dark:bg-yellow-900/10 border-l-yellow-500'
                          } shadow-lg`}
                        >
                          <h3 className={`text-lg font-semibold mb-2 ${
                            insight.type === 'achievement' ? 'text-green-800 dark:text-green-200' :
                            insight.type === 'positive' ? 'text-blue-800 dark:text-blue-200' :
                            insight.type === 'concern' ? 'text-red-800 dark:text-red-200' :
                            'text-yellow-800 dark:text-yellow-200'
                          }`}>
                            {insight.title}
                          </h3>
                          <p className={`${
                            insight.type === 'achievement' ? 'text-green-700 dark:text-green-300' :
                            insight.type === 'positive' ? 'text-blue-700 dark:text-blue-300' :
                            insight.type === 'concern' ? 'text-red-700 dark:text-red-300' :
                            'text-yellow-700 dark:text-yellow-300'
                          }`}>
                            {insight.message}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
                      <TrophyIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        No insights yet
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Track your mood for at least a week to see personalized insights and recommendations.
                      </p>
                    </div>
                  )}

                  {/* Recommendations */}
                  {analytics && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Personalized Recommendations
                      </h3>
                      
                      <div className="space-y-4">
                        {analytics.averageMood < 5 && (
                          <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg">
                            <p className="text-blue-800 dark:text-blue-200">
                              💙 Consider reaching out to a peer supporter for additional emotional support during this challenging time.
                            </p>
                          </div>
                        )}
                        
                        {currentStreak >= 7 && (
                          <div className="p-4 bg-green-50 dark:bg-green-900/10 rounded-lg">
                            <p className="text-green-800 dark:text-green-200">
                              🎉 Amazing consistency! You've been tracking for {currentStreak} days. This self-awareness is a powerful tool for mental wellness.
                            </p>
                          </div>
                        )}
                        
                        {analytics.trendDirection === 'improving' && (
                          <div className="p-4 bg-purple-50 dark:bg-purple-900/10 rounded-lg">
                            <p className="text-purple-800 dark:text-purple-200">
                              📈 Your mood trend is improving! Consider documenting what strategies or changes have been helping you feel better.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Floating Action Button for Mobile */}
        <div className="sm:hidden fixed bottom-6 right-6">
          <Button
            onClick={() => setShowMoodTracker(true)}
            className="w-14 h-14 rounded-full shadow-lg"
            size="lg"
          >
            <HeartIcon className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </>
  );
};

export default MoodTracking;
