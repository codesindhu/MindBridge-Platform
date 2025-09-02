import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { format, startOfDay, endOfDay, eachDayOfInterval, subDays } from 'date-fns';
import { motion } from 'framer-motion';
import { 
  TrendingUpIcon, 
  TrendingDownIcon,
  MinusIcon,
  CalendarIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import clsx from 'clsx';

import { useMoodStore } from '@/store/moodStore';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const MoodChart = ({ 
  timeRange = '7d', 
  showTrend = true, 
  showAverage = true,
  height = 300,
  className 
}) => {
  const { moodEntries, isLoading } = useMoodStore();

  const chartData = useMemo(() => {
    if (!moodEntries || moodEntries.length === 0) {
      return { labels: [], datasets: [] };
    }

    // Calculate date range
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    const endDate = endOfDay(new Date());
    const startDate = startOfDay(subDays(endDate, days - 1));

    // Generate all dates in range
    const dateRange = eachDayOfInterval({ start: startDate, end: endDate });
    
    // Create mood data map
    const moodMap = new Map();
    moodEntries.forEach(entry => {
      const dateKey = format(new Date(entry.date), 'yyyy-MM-dd');
      moodMap.set(dateKey, entry.moodScore);
    });

    // Generate chart data
    const labels = dateRange.map(date => format(date, 'MMM d'));
    const data = dateRange.map(date => {
      const dateKey = format(date, 'yyyy-MM-dd');
      return moodMap.get(dateKey) || null;
    });

    // Calculate average for trend line
    const validData = data.filter(value => value !== null);
    const average = validData.length > 0 
      ? validData.reduce((sum, value) => sum + value, 0) / validData.length 
      : 5;

    const datasets = [
      {
        label: 'Mood Score',
        data,
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        pointBackgroundColor: data.map(value => {
          if (value === null) return 'transparent';
          if (value <= 3) return '#ef4444';
          if (value <= 5) return '#f59e0b';
          if (value <= 7) return '#10b981';
          return '#8b5cf6';
        }),
        pointBorderColor: data.map(value => {
          if (value === null) return 'transparent';
          if (value <= 3) return '#dc2626';
          if (value <= 5) return '#d97706';
          if (value <= 7) return '#059669';
          return '#7c3aed';
        }),
        pointRadius: 6,
        pointHoverRadius: 8,
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        spanGaps: false,
      },
    ];

    // Add average line if enabled
    if (showAverage && validData.length > 0) {
      datasets.push({
        label: `Average (${average.toFixed(1)})`,
        data: labels.map(() => average),
        borderColor: '#64748b',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        pointRadius: 0,
        borderWidth: 2,
      });
    }

    return { labels, datasets };
  }, [moodEntries, timeRange, showAverage]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: showAverage,
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#667eea',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          title: (tooltipItems) => {
            return `Date: ${tooltipItems[0].label}`;
          },
          label: (context) => {
            if (context.datasetIndex === 0 && context.raw !== null) {
              const mood = context.raw;
              let moodLabel = '';
              if (mood <= 3) moodLabel = 'Poor';
              else if (mood <= 5) moodLabel = 'Below Average';
              else if (mood <= 7) moodLabel = 'Good';
              else moodLabel = 'Excellent';
              
              return `Mood: ${mood}/10 (${moodLabel})`;
            }
            return context.dataset.label;
          },
        },
      },
    },
    scales: {
      x: {
        display: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          maxTicksLimit: 8,
        },
      },
      y: {
        display: true,
        min: 1,
        max: 10,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          stepSize: 1,
          callback: (value) => `${value}/10`,
        },
      },
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    },
  };

  // Calculate trend
  const trendData = useMemo(() => {
    if (!showTrend || !chartData.datasets[0] || chartData.datasets[0].data.length < 2) {
      return null;
    }

    const validData = chartData.datasets[0].data.filter(value => value !== null);
    if (validData.length < 2) return null;

    const firstHalf = validData.slice(0, Math.floor(validData.length / 2));
    const secondHalf = validData.slice(Math.floor(validData.length / 2));

    const firstAverage = firstHalf.reduce((sum, value) => sum + value, 0) / firstHalf.length;
    const secondAverage = secondHalf.reduce((sum, value) => sum + value, 0) / secondHalf.length;

    const difference = secondAverage - firstAverage;
    const percentChange = Math.abs((difference / firstAverage) * 100);

    return {
      direction: difference > 0.5 ? 'up' : difference < -0.5 ? 'down' : 'stable',
      change: Math.abs(difference).toFixed(1),
      percentChange: percentChange.toFixed(1),
      average: secondAverage.toFixed(1),
    };
  }, [chartData, showTrend]);

  if (isLoading) {
    return (
      <div className={clsx('bg-white rounded-xl shadow-lg p-6', className)}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!moodEntries || moodEntries.length === 0) {
    return (
      <div className={clsx('bg-white rounded-xl shadow-lg p-6', className)}>
        <div className="text-center py-12">
          <ChartBarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No mood data yet</h3>
          <p className="text-gray-600">
            Start tracking your mood to see trends and patterns over time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={clsx('bg-white rounded-xl shadow-lg p-6', className)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-1">
            Mood Trends
          </h2>
          <div className="flex items-center text-sm text-gray-600">
            <CalendarIcon className="w-4 h-4 mr-1" />
            <span>
              {timeRange === '7d' ? 'Last 7 days' : 
               timeRange === '30d' ? 'Last 30 days' : 'Last 3 months'}
            </span>
          </div>
        </div>

        {/* Trend Indicator */}
        {trendData && (
          <div className={clsx(
            'flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium',
            trendData.direction === 'up' && 'bg-green-100 text-green-700',
            trendData.direction === 'down' && 'bg-red-100 text-red-700',
            trendData.direction === 'stable' && 'bg-gray-100 text-gray-700'
          )}>
            {trendData.direction === 'up' && <TrendingUpIcon className="w-4 h-4" />}
            {trendData.direction === 'down' && <TrendingDownIcon className="w-4 h-4" />}
            {trendData.direction === 'stable' && <MinusIcon className="w-4 h-4" />}
            
            <span>
              {trendData.direction === 'up' && `+${trendData.change} improvement`}
              {trendData.direction === 'down' && `-${trendData.change} decline`}
              {trendData.direction === 'stable' && 'Stable trend'}
            </span>
          </div>
        )}
      </div>

      {/* Chart */}
      <div style={{ height: `${height}px` }}>
        <Line data={chartData} options={chartOptions} />
      </div>

      {/* Stats Summary */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600 mb-1">
            {chartData.datasets[0] ? 
              (chartData.datasets[0].data.filter(v => v !== null).reduce((sum, v) => sum + v, 0) / 
               chartData.datasets[0].data.filter(v => v !== null).length).toFixed(1) 
              : '0'}
          </div>
          <div className="text-sm text-gray-600">Average Mood</div>
        </div>
        
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600 mb-1">
            {chartData.datasets[0] ? 
              Math.max(...chartData.datasets[0].data.filter(v => v !== null)) 
              : '0'}
          </div>
          <div className="text-sm text-gray-600">Highest Mood</div>
        </div>
        
        <div className="text-center p-4 bg-purple-50 rounded-lg">
          <div className="text-2xl font-bold text-purple-600 mb-1">
            {chartData.datasets[0] ? 
              chartData.datasets[0].data.filter(v => v !== null).length 
              : '0'}
          </div>
          <div className="text-sm text-gray-600">Entries Logged</div>
        </div>
      </div>

      {/* Mood Scale Reference */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Mood Scale Reference:</h4>
        <div className="grid grid-cols-5 gap-2 text-xs">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
            <span>1-3: Poor</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
            <span>4-5: Below Avg</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
            <span>6-7: Good</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <span>8-9: Great</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
            <span>10: Perfect</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MoodChart;
