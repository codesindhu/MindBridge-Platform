import { motion } from 'framer-motion';
import { 
  UsersIcon,
  ChatBubbleLeftRightIcon,
  HeartIcon,
  TrophyIcon,
  ClockIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  MinusIcon
} from '@heroicons/react/24/outline';
import clsx from 'clsx';

const AnalyticsCards = ({ userStats, showTrends = true, className }) => {
  
  const cards = [
    {
      title: 'Support Sessions',
      value: userStats?.supportSessionsGiven || 0,
      change: userStats?.sessionGrowth,
      icon: ChatBubbleLeftRightIcon,
      color: 'blue',
      description: 'Total sessions provided'
    },
    {
      title: 'People Helped',
      value: userStats?.peopleHelped || 0,
      change: userStats?.helpGrowth,
      icon: UsersIcon,
      color: 'green',
      description: 'Unique users supported'
    },
    {
      title: 'Average Mood',
      value: `${userStats?.averageMood?.toFixed(1) || '0.0'}/10`,
      change: userStats?.moodTrend,
      icon: HeartIcon,
      color: 'pink',
      description: 'Your mood average'
    },
    {
      title: 'Helpful Votes',
      value: userStats?.helpfulVotes || 0,
      change: userStats?.voteGrowth,
      icon: TrophyIcon,
      color: 'yellow',
      description: 'Community recognition'
    },
  ];

  const getTrendIcon = (change) => {
    if (!change || change === 0) return MinusIcon;
    return change > 0 ? TrendingUpIcon : TrendingDownIcon;
  };

  const getTrendColor = (change) => {
    if (!change || change === 0) return 'text-gray-600';
    return change > 0 ? 'text-green-600' : 'text-red-600';
  };

  const getCardGradient = (color) => {
    const gradients = {
      blue: 'from-blue-500 to-blue-600',
      green: 'from-green-500 to-green-600',
      pink: 'from-pink-500 to-pink-600',
      yellow: 'from-yellow-500 to-yellow-600',
      purple: 'from-purple-500 to-purple-600',
      red: 'from-red-500 to-red-600',
    };
    return gradients[color] || gradients.blue;
  };

  return (
    <div className={clsx('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6', className)}>
      {cards.map((card, index) => {
        const TrendIcon = getTrendIcon(card.change);
        
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 bg-gradient-to-br ${getCardGradient(card.color)} rounded-lg flex items-center justify-center`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
              
              {showTrends && card.change !== undefined && (
                <div className={`flex items-center space-x-1 text-sm ${getTrendColor(card.change)}`}>
                  <TrendIcon className="w-4 h-4" />
                  <span className="font-medium">
                    {card.change > 0 ? '+' : ''}{card.change}%
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-2xl font-bold text-gray-900">
                {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
              </div>
              
              <div>
                <div className="text-sm font-medium text-gray-700">
                  {card.title}
                </div>
                <div className="text-xs text-gray-500">
                  {card.description}
                </div>
              </div>
            </div>

            {/* Progress bar for certain metrics */}
            {card.title === 'Average Mood' && userStats?.averageMood && (
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      userStats.averageMood >= 7 ? 'bg-green-500' :
                      userStats.averageMood >= 5 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${(userStats.averageMood / 10) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Additional context for certain cards */}
            {card.title === 'Support Sessions' && userStats?.totalMinutesHelped && (
              <div className="mt-3 text-xs text-gray-500">
                {Math.round(userStats.totalMinutesHelped / 60)} hours total
              </div>
            )}

            {card.title === 'Helpful Votes' && userStats?.successRate && (
              <div className="mt-3 text-xs text-gray-500">
                {userStats.successRate}% success rate
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};

export default AnalyticsCards;
