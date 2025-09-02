import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './useAuth';
import { useLocalStorage } from './useLocalStorage';
import { startOfDay, endOfDay, subDays, format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

/**
 * Custom hook for mood data management and analytics
 */
export const useMoodData = (options = {}) => {
  const {
    autoFetch = true,
    cacheTimeout = 5 * 60 * 1000, // 5 minutes
    enableAnalytics = true,
  } = options;

  const { isAuthenticated, user } = useAuth();
  const [cachedEntries, setCachedEntries] = useLocalStorage('moodEntries', []);
  const [lastFetch, setLastFetch] = useLocalStorage('moodDataLastFetch', null);

  const [moodEntries, setMoodEntries] = useState([]);
  const [todaysMood, setTodaysMood] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch mood entries from API
  const fetchMoodEntries = useCallback(async (dateRange = null) => {
    if (!isAuthenticated) return;

    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      
      if (dateRange) {
        params.append('startDate', dateRange.start);
        params.append('endDate', dateRange.end);
      } else {
        // Default to last 90 days
        const startDate = format(subDays(new Date(), 90), 'yyyy-MM-dd');
        const endDate = format(new Date(), 'yyyy-MM-dd');
        params.append('startDate', startDate);
        params.append('endDate', endDate);
      }

      const response = await fetch(`/api/mood/entries?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const entries = data.entries || [];
        
        setMoodEntries(entries);
        setCachedEntries(entries);
        setLastFetch(new Date().toISOString());
        
        // Update today's mood
        const today = format(new Date(), 'yyyy-MM-dd');
        const todaysEntry = entries.find(entry => entry.date === today);
        setTodaysMood(todaysEntry || null);
        
        return { success: true, entries };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch mood entries');
      }
    } catch (err) {
      const errorMessage = err.message || 'Network error occurred';
      setError(errorMessage);
      console.error('Fetch mood entries error:', err);
      
      // Use cached data if available
      if (cachedEntries.length > 0) {
        setMoodEntries(cachedEntries);
        toast.error('Using offline data - ' + errorMessage);
      } else {
        toast.error(errorMessage);
      }
      
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, setCachedEntries, setLastFetch, cachedEntries]);

  // Create new mood entry
  const createMoodEntry = useCallback(async (moodData) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to track your mood');
      return { success: false };
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/mood/entries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          ...moodData,
          userId: user.id,
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        const newEntry = await response.json();
        
        // Update local state
        setMoodEntries(prev => {
          const filtered = prev.filter(entry => entry.date !== newEntry.date);
          return [newEntry, ...filtered].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
          );
        });

        // Update today's mood if it's today's entry
        const today = format(new Date(), 'yyyy-MM-dd');
        if (newEntry.date === today) {
          setTodaysMood(newEntry);
        }

        // Update cache
        const updatedEntries = moodEntries.map(entry => 
          entry.date === newEntry.date ? newEntry : entry
        );
        if (!moodEntries.find(entry => entry.date === newEntry.date)) {
          updatedEntries.unshift(newEntry);
        }
        setCachedEntries(updatedEntries);

        return { success: true, entry: newEntry };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save mood entry');
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to save mood entry';
      setError(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user?.id, moodEntries, setCachedEntries]);

  // Update existing mood entry
  const updateMoodEntry = useCallback(async (entryId, updates) => {
    if (!isAuthenticated) return { success: false };

    setIsLoading(true);

    try {
      const response = await fetch(`/api/mood/entries/${entryId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const updatedEntry = await response.json();
        
        setMoodEntries(prev => 
          prev.map(entry => 
            entry._id === entryId ? updatedEntry : entry
          )
        );

        // Update today's mood if it's today's entry
        const today = format(new Date(), 'yyyy-MM-dd');
        if (updatedEntry.date === today) {
          setTodaysMood(updatedEntry);
        }

        toast.success('Mood entry updated successfully!');
        return { success: true, entry: updatedEntry };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update mood entry');
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to update mood entry';
      setError(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Delete mood entry
  const deleteMoodEntry = useCallback(async (entryId) => {
    if (!isAuthenticated) return { success: false };

    setIsLoading(true);

    try {
      const response = await fetch(`/api/mood/entries/${entryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        setMoodEntries(prev => prev.filter(entry => entry._id !== entryId));
        
        // Clear today's mood if it was deleted
        if (todaysMood?._id === entryId) {
          setTodaysMood(null);
        }

        toast.success('Mood entry deleted');
        return { success: true };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete mood entry');
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to delete mood entry';
      setError(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, todaysMood]);

  // Get mood analytics
  const analytics = useMemo(() => {
    if (!enableAnalytics || moodEntries.length === 0) {
      return null;
    }

    const entries = moodEntries.filter(entry => entry.moodScore);
    if (entries.length === 0) return null;

    // Calculate averages
    const totalScore = entries.reduce((sum, entry) => sum + entry.moodScore, 0);
    const averageMood = totalScore / entries.length;

    // Weekly average (last 7 days)
    const weekAgo = subDays(new Date(), 7);
    const weekEntries = entries.filter(entry => 
      parseISO(entry.date) >= weekAgo
    );
    const weeklyAverage = weekEntries.length > 0
      ? weekEntries.reduce((sum, entry) => sum + entry.moodScore, 0) / weekEntries.length
      : null;

    // Monthly average (last 30 days)
    const monthAgo = subDays(new Date(), 30);
    const monthEntries = entries.filter(entry => 
      parseISO(entry.date) >= monthAgo
    );
    const monthlyAverage = monthEntries.length > 0
      ? monthEntries.reduce((sum, entry) => sum + entry.moodScore, 0) / monthEntries.length
      : null;

    // Mood distribution
    const moodDistribution = entries.reduce((acc, entry) => {
      const score = entry.moodScore;
      if (score <= 3) acc.poor++;
      else if (score <= 5) acc.belowAverage++;
      else if (score <= 7) acc.good++;
      else acc.excellent++;
      return acc;
    }, { poor: 0, belowAverage: 0, good: 0, excellent: 0 });

    // Streak calculation
    const sortedEntries = entries.sort((a, b) => new Date(b.date) - new Date(a.date));
    let currentStreak = 0;
    let checkDate = new Date();
    
    for (const entry of sortedEntries) {
      const entryDate = parseISO(entry.date);
      const expectedDate = format(checkDate, 'yyyy-MM-dd');
      
      if (entry.date === expectedDate) {
        currentStreak++;
        checkDate = subDays(checkDate, 1);
      } else {
        break;
      }
    }

    // Most common emotions
    const emotionCounts = {};
    entries.forEach(entry => {
      if (entry.emotions) {
        entry.emotions.forEach(emotion => {
          emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
        });
      }
    });

    const topEmotions = Object.entries(emotionCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([emotion, count]) => ({ emotion, count }));

    // Trend analysis (last 14 days vs previous 14 days)
    const last14Days = entries.filter(entry => 
      parseISO(entry.date) >= subDays(new Date(), 14)
    );
    const previous14Days = entries.filter(entry => {
      const entryDate = parseISO(entry.date);
      return entryDate >= subDays(new Date(), 28) && entryDate < subDays(new Date(), 14);
    });

    let trendDirection = 'stable';
    if (last14Days.length > 0 && previous14Days.length > 0) {
      const recentAvg = last14Days.reduce((sum, e) => sum + e.moodScore, 0) / last14Days.length;
      const previousAvg = previous14Days.reduce((sum, e) => sum + e.moodScore, 0) / previous14Days.length;
      const difference = recentAvg - previousAvg;
      
      if (difference > 0.5) trendDirection = 'improving';
      else if (difference < -0.5) trendDirection = 'declining';
    }

    return {
      totalEntries: entries.length,
      averageMood: Number(averageMood.toFixed(1)),
      weeklyAverage: weeklyAverage ? Number(weeklyAverage.toFixed(1)) : null,
      monthlyAverage: monthlyAverage ? Number(monthlyAverage.toFixed(1)) : null,
      currentStreak,
      moodDistribution,
      topEmotions,
      trendDirection,
      highestMood: Math.max(...entries.map(e => e.moodScore)),
      lowestMood: Math.min(...entries.map(e => e.moodScore)),
      lastEntry: entries[0]?.date,
    };
  }, [moodEntries, enableAnalytics]);

  // Get mood for specific date
  const getMoodForDate = useCallback((date) => {
    const dateStr = typeof date === 'string' ? date : format(date, 'yyyy-MM-dd');
    return moodEntries.find(entry => entry.date === dateStr) || null;
  }, [moodEntries]);

  // Get mood entries for date range
  const getMoodRange = useCallback((startDate, endDate) => {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    
    return moodEntries.filter(entry => {
      const entryDate = parseISO(entry.date);
      return entryDate >= start && entryDate <= end;
    });
  }, [moodEntries]);

  // Check if data needs refresh
  const needsRefresh = useCallback(() => {
    if (!lastFetch) return true;
    const lastFetchTime = new Date(lastFetch);
    return Date.now() - lastFetchTime > cacheTimeout;
  }, [lastFetch, cacheTimeout]);

  // Auto-fetch on mount and auth changes
  useEffect(() => {
    if (autoFetch && isAuthenticated && (needsRefresh() || moodEntries.length === 0)) {
      fetchMoodEntries();
    } else if (isAuthenticated && cachedEntries.length > 0) {
      setMoodEntries(cachedEntries);
      const today = format(new Date(), 'yyyy-MM-dd');
      const todaysEntry = cachedEntries.find(entry => entry.date === today);
      setTodaysMood(todaysEntry || null);
    }
  }, [autoFetch, isAuthenticated, needsRefresh, fetchMoodEntries, moodEntries.length, cachedEntries]);

  // Clear data on logout
  useEffect(() => {
    if (!isAuthenticated) {
      setMoodEntries([]);
      setTodaysMood(null);
      setError(null);
    }
  }, [isAuthenticated]);

  return {
    // Data
    moodEntries,
    todaysMood,
    analytics,
    
    // State
    isLoading,
    error,
    
    // Actions
    fetchMoodEntries,
    createMoodEntry,
    updateMoodEntry,
    deleteMoodEntry,
    
    // Utilities
    getMoodForDate,
    getMoodRange,
    needsRefresh,
    
    // Computed properties
    hasEntries: moodEntries.length > 0,
    hasTodaysMood: todaysMood !== null,
    entriesCount: moodEntries.length,
  };
};

// Specialized hook for mood tracking widget
export const useMoodTracker = () => {
  const {
    todaysMood,
    createMoodEntry,
    updateMoodEntry,
    isLoading,
    analytics,
  } = useMoodData();

  const [isTracking, setIsTracking] = useState(false);

  const trackMood = useCallback(async (moodData) => {
    setIsTracking(true);
    
    try {
      let result;
      if (todaysMood) {
        result = await updateMoodEntry(todaysMood._id, moodData);
      } else {
        result = await createMoodEntry({
          ...moodData,
          date: format(new Date(), 'yyyy-MM-dd'),
        });
      }
      
      return result;
    } finally {
      setIsTracking(false);
    }
  }, [todaysMood, createMoodEntry, updateMoodEntry]);

  return {
    todaysMood,
    trackMood,
    isTracking: isTracking || isLoading,
    hasTrackedToday: todaysMood !== null,
    weeklyAverage: analytics?.weeklyAverage,
    currentStreak: analytics?.currentStreak || 0,
  };
};

// Hook for mood insights and recommendations
export const useMoodInsights = () => {
  const { analytics, moodEntries } = useMoodData();

  const insights = useMemo(() => {
    if (!analytics || moodEntries.length < 7) {
      return [];
    }

    const insights = [];

    // Streak insights
    if (analytics.currentStreak >= 7) {
      insights.push({
        type: 'achievement',
        title: `${analytics.currentStreak} Day Streak! 🔥`,
        message: `You've been consistently tracking your mood. Keep it up!`,
        priority: 'high',
      });
    } else if (analytics.currentStreak === 0) {
      insights.push({
        type: 'reminder',
        title: 'Track Your Mood Today',
        message: `Regular mood tracking helps identify patterns and triggers.`,
        priority: 'medium',
      });
    }

    // Trend insights
    if (analytics.trendDirection === 'improving') {
      insights.push({
        type: 'positive',
        title: 'Positive Trend 📈',
        message: `Your mood has been improving over the past two weeks.`,
        priority: 'high',
      });
    } else if (analytics.trendDirection === 'declining') {
      insights.push({
        type: 'concern',
        title: 'Mood Decline Noticed',
        message: `Consider reaching out for support or reviewing what might be affecting your mood.`,
        priority: 'high',
      });
    }

    // Weekly average insights
    if (analytics.weeklyAverage && analytics.weeklyAverage < 4) {
      insights.push({
        type: 'support',
        title: 'Difficult Week',
        message: `Your average mood this week is below normal. Remember that support is available.`,
        priority: 'high',
      });
    }

    return insights.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }, [analytics, moodEntries]);

  return {
    insights,
    hasInsights: insights.length > 0,
  };
};

export default useMoodData;
