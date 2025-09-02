/**
 * Formatting utility functions for MindBridge application
 * Handles dates, numbers, text, and various data transformations
 */

import { 
  format, 
  formatDistance, 
  formatDistanceToNow, 
  formatRelative, 
  parseISO, 
  isValid,
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
} from 'date-fns';

// Date Formatters
export const dateFormatters = {
  /**
   * Format date to readable string
   */
  formatDate(date, formatString = 'PPP') {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Invalid date';
    
    return format(dateObj, formatString);
  },

  /**
   * Format date and time
   */
  formatDateTime(date, formatString = 'PPpp') {
    return this.formatDate(date, formatString);
  },

  /**
   * Format time only
   */
  formatTime(date, formatString = 'p') {
    return this.formatDate(date, formatString);
  },

  /**
   * Format relative time (e.g., "2 hours ago")
   */
  formatRelativeTime(date) {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Invalid date';
    
    return formatDistanceToNow(dateObj, { addSuffix: true });
  },

  /**
   * Format smart relative time with fallback
   */
  formatSmartTime(date) {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Invalid date';
    
    const now = new Date();
    const diffInMinutes = differenceInMinutes(now, dateObj);
    const diffInHours = differenceInHours(now, dateObj);
    const diffInDays = differenceInDays(now, dateObj);

    // Less than 1 minute
    if (diffInMinutes < 1) {
      return 'Just now';
    }
    
    // Less than 1 hour
    if (diffInHours < 1) {
      return `${diffInMinutes}m ago`;
    }
    
    // Less than 24 hours
    if (diffInDays < 1) {
      return `${diffInHours}h ago`;
    }
    
    // Less than 7 days
    if (diffInDays < 7) {
      return `${diffInDays}d ago`;
    }
    
    // More than 7 days - show date
    return format(dateObj, 'MMM d');
  },

  /**
   * Format date for mood chart labels
   */
  formatChartDate(date, range = '7d') {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return '';
    
    switch (range) {
      case '7d':
        return format(dateObj, 'EEE'); // Mon, Tue, etc.
      case '30d':
        return format(dateObj, 'MMM d'); // Jan 1, Jan 2, etc.
      case '90d':
      case '1y':
        return format(dateObj, 'MMM'); // Jan, Feb, etc.
      default:
        return format(dateObj, 'MMM d');
    }
  },

  /**
   * Format duration between two dates
   */
  formatDuration(startDate, endDate) {
    if (!startDate || !endDate) return '';
    
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    
    if (!isValid(start) || !isValid(end)) return '';
    
    return formatDistance(start, end);
  },

  /**
   * Format date for API requests (ISO format)
   */
  formatAPIDate(date) {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return '';
    
    return dateObj.toISOString();
  },
};

// Number Formatters
export const numberFormatters = {
  /**
   * Format number with commas
   */
  formatNumber(number, options = {}) {
    if (typeof number !== 'number' || isNaN(number)) return '0';
    
    const {
      minimumFractionDigits = 0,
      maximumFractionDigits = 2,
      locale = 'en-US'
    } = options;
    
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(number);
  },

  /**
   * Format percentage
   */
  formatPercentage(number, decimals = 1) {
    if (typeof number !== 'number' || isNaN(number)) return '0%';
    
    return new Intl.NumberFormat('en-US', {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(number / 100);
  },

  /**
   * Format currency
   */
  formatCurrency(amount, currency = 'USD') {
    if (typeof amount !== 'number' || isNaN(amount)) return '$0.00';
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  },

  /**
   * Format large numbers with abbreviations (K, M, B)
   */
  formatCompactNumber(number) {
    if (typeof number !== 'number' || isNaN(number)) return '0';
    
    const formatter = new Intl.NumberFormat('en-US', {
      notation: 'compact',
      compactDisplay: 'short',
    });
    
    return formatter.format(number);
  },

  /**
   * Format file size
   */
  formatFileSize(bytes) {
    if (typeof bytes !== 'number' || bytes === 0) return '0 B';
    
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  },

  /**
   * Format mood score with label
   */
  formatMoodScore(score, includeEmoji = false) {
    if (typeof score !== 'number' || score < 1 || score > 10) return 'Unknown';
    
    const moodLabels = {
      1: { label: 'Very Poor', emoji: '😭' },
      2: { label: 'Poor', emoji: '😢' },
      3: { label: 'Not Great', emoji: '😟' },
      4: { label: 'Below Average', emoji: '😕' },
      5: { label: 'Okay', emoji: '😐' },
      6: { label: 'Decent', emoji: '🙂' },
      7: { label: 'Good', emoji: '😊' },
      8: { label: 'Great', emoji: '😄' },
      9: { label: 'Excellent', emoji: '😍' },
      10: { label: 'Perfect', emoji: '🤩' },
    };
    
    const mood = moodLabels[score];
    return includeEmoji ? `${mood.emoji} ${mood.label}` : mood.label;
  },

  /**
   * Format trust score with color class
   */
  formatTrustScore(score) {
    if (typeof score !== 'number' || score < 0 || score > 100) {
      return { value: '0', colorClass: 'text-gray-500', label: 'No Score' };
    }
    
    let colorClass = 'text-gray-500';
    let label = 'Low Trust';
    
    if (score >= 80) {
      colorClass = 'text-green-600';
      label = 'High Trust';
    } else if (score >= 60) {
      colorClass = 'text-blue-600';
      label = 'Good Trust';
    } else if (score >= 40) {
      colorClass = 'text-yellow-600';
      label = 'Fair Trust';
    } else {
      colorClass = 'text-red-600';
      label = 'Low Trust';
    }
    
    return {
      value: score.toString(),
      colorClass,
      label,
    };
  },
};

// Text Formatters
export const textFormatters = {
  /**
   * Capitalize first letter of each word
   */
  titleCase(str) {
    if (!str) return '';
    
    return str.replace(/\w\S*/g, (txt) => 
      txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  },

  /**
   * Convert to sentence case
   */
  sentenceCase(str) {
    if (!str) return '';
    
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  },

  /**
   * Convert camelCase to readable format
   */
  camelToReadable(str) {
    if (!str) return '';
    
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  },

  /**
   * Truncate text with ellipsis
   */
  truncate(str, length = 100, suffix = '...') {
    if (!str) return '';
    if (str.length <= length) return str;
    
    return str.substring(0, length - suffix.length) + suffix;
  },

  /**
   * Truncate text at word boundary
   */
  truncateWords(str, wordCount = 20, suffix = '...') {
    if (!str) return '';
    
    const words = str.split(' ');
    if (words.length <= wordCount) return str;
    
    return words.slice(0, wordCount).join(' ') + suffix;
  },

  /**
   * Format username display
   */
  formatUsername(username, isVerified = false) {
    if (!username) return 'Anonymous';
    
    const formatted = `@${username}`;
    return isVerified ? `${formatted} ✓` : formatted;
  },

  /**
   * Format display name
   */
  formatDisplayName(displayName, username, fallback = 'Anonymous User') {
    if (displayName?.trim()) return displayName.trim();
    if (username?.trim()) return username.trim();
    return fallback;
  },

  /**
   * Format initials from name
   */
  formatInitials(name) {
    if (!name) return '??';
    
    const names = name.trim().split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    
    return name.substring(0, 2).toUpperCase();
  },

  /**
   * Format hashtags in text
   */
  formatHashtags(text) {
    if (!text) return '';
    
    return text.replace(/#(\w+)/g, '<span class="text-primary-600 font-medium">#$1</span>');
  },

  /**
   * Format mentions in text
   */
  formatMentions(text) {
    if (!text) return '';
    
    return text.replace(/@(\w+)/g, '<span class="text-primary-600 font-medium">@$1</span>');
  },

  /**
   * Format URLs in text
   */
  formatLinks(text) {
    if (!text) return '';
    
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-primary-600 underline">$1</a>');
  },

  /**
   * Strip HTML tags
   */
  stripHTML(str) {
    if (!str) return '';
    return str.replace(/<[^>]*>/g, '');
  },

  /**
   * Format message preview
   */
  formatMessagePreview(message, maxLength = 60) {
    if (!message?.content) return 'No message content';
    
    let preview = message.content;
    
    // Handle different message types
    switch (message.type) {
      case 'image':
        return '📷 Image';
      case 'file':
        return `📎 ${message.fileName || 'File'}`;
      case 'system':
        return `🔔 ${preview}`;
      case 'crisis_alert':
        return '🚨 Crisis Alert';
      default:
        preview = this.stripHTML(preview);
        return this.truncate(preview, maxLength);
    }
  },

  /**
   * Format search query highlighting
   */
  highlightSearchTerms(text, searchTerm) {
    if (!text || !searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200 px-1">$1</mark>');
  },

  /**
   * Format room name display
   */
  formatRoomName(room, user) {
    if (room.name) return room.name;
    
    // For private chats, show other participant's name
    if (room.type === 'private_message' && room.participants) {
      const otherParticipant = room.participants.find(p => p.id !== user?.id);
      return otherParticipant?.displayName || otherParticipant?.username || 'Private Chat';
    }
    
    return room.topic || 'Support Chat';
  },
};

// Crisis Formatters
export const crisisFormatters = {
  /**
   * Format crisis severity
   */
  formatSeverity(severity) {
    const severityMap = {
      low: { label: 'Low', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
      medium: { label: 'Medium', color: 'text-orange-600', bgColor: 'bg-orange-100' },
      high: { label: 'High', color: 'text-red-600', bgColor: 'bg-red-100' },
      critical: { label: 'Critical', color: 'text-red-800', bgColor: 'bg-red-200' },
    };
    
    return severityMap[severity] || severityMap.medium;
  },

  /**
   * Format alert status
   */
  formatAlertStatus(status) {
    const statusMap = {
      pending: { label: 'Pending', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
      acknowledged: { label: 'Acknowledged', color: 'text-blue-600', bgColor: 'bg-blue-100' },
      in_progress: { label: 'In Progress', color: 'text-purple-600', bgColor: 'bg-purple-100' },
      resolved: { label: 'Resolved', color: 'text-green-600', bgColor: 'bg-green-100' },
      escalated: { label: 'Escalated', color: 'text-red-600', bgColor: 'bg-red-100' },
    };
    
    return statusMap[status] || statusMap.pending;
  },

  /**
   * Format response time
   */
  formatResponseTime(responseTime) {
    if (!responseTime || responseTime < 0) return 'N/A';
    
    const minutes = Math.floor(responseTime / 60000);
    const seconds = Math.floor((responseTime % 60000) / 1000);
    
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    
    return `${seconds}s`;
  },
};

// Chart Data Formatters
export const chartFormatters = {
  /**
   * Format mood chart data
   */
  formatMoodChartData(entries, range = '7d') {
    const labels = [];
    const data = [];
    
    entries.forEach(entry => {
      labels.push(dateFormatters.formatChartDate(entry.date, range));
      data.push(entry.moodScore);
    });
    
    return { labels, data };
  },

  /**
   * Format analytics chart data
   */
  formatAnalyticsData(rawData, metric) {
    return rawData.map(item => ({
      label: item.label || dateFormatters.formatDate(item.date),
      value: item[metric] || 0,
    }));
  },

  /**
   * Format pie chart data
   */
  formatPieChartData(data, labelKey = 'label', valueKey = 'value') {
    return {
      labels: data.map(item => item[labelKey]),
      datasets: [{
        data: data.map(item => item[valueKey]),
        backgroundColor: [
          '#667eea', '#764ba2', '#10b981', '#f59e0b', 
          '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16'
        ],
      }],
    };
  },
};

// Status Formatters
export const statusFormatters = {
  /**
   * Format user online status
   */
  formatUserStatus(status, lastActive) {
    const statusMap = {
      online: { label: 'Online', color: 'text-green-600', indicator: 'bg-green-400' },
      away: { label: 'Away', color: 'text-yellow-600', indicator: 'bg-yellow-400' },
      busy: { label: 'Busy', color: 'text-red-600', indicator: 'bg-red-400' },
      invisible: { label: 'Invisible', color: 'text-gray-600', indicator: 'bg-gray-400' },
      offline: { label: 'Offline', color: 'text-gray-600', indicator: 'bg-gray-400' },
    };
    
    const statusInfo = statusMap[status] || statusMap.offline;
    
    // If offline, show last active time
    if (status === 'offline' && lastActive) {
      statusInfo.label = `Last seen ${dateFormatters.formatRelativeTime(lastActive)}`;
    }
    
    return statusInfo;
  },

  /**
   * Format loading state
   */
  formatLoadingState(isLoading, error = null, emptyMessage = 'No data available') {
    if (isLoading) {
      return { message: 'Loading...', type: 'loading' };
    }
    
    if (error) {
      return { message: error.message || 'An error occurred', type: 'error' };
    }
    
    return { message: emptyMessage, type: 'empty' };
  },
};

// Export all formatters
export default {
  date: dateFormatters,
  number: numberFormatters,
  text: textFormatters,
  crisis: crisisFormatters,
  chart: chartFormatters,
  status: statusFormatters,
};
