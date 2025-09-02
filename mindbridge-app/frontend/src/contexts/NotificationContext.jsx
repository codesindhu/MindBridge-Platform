import { createContext, useContext, useReducer, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';
import toast from 'react-hot-toast';

// Initial state
const initialState = {
  notifications: [],
  unreadCount: 0,
  preferences: {
    email: true,
    push: true,
    sound: true,
    crisis: true,
    newMatches: true,
    reminders: true,
    followUps: true,
  },
  hasActiveCrisis: false,
  isLoading: false,
  error: null,
};

// Action types
const NOTIFICATION_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_NOTIFICATIONS: 'SET_NOTIFICATIONS',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  UPDATE_NOTIFICATION: 'UPDATE_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  MARK_AS_READ: 'MARK_AS_READ',
  MARK_ALL_AS_READ: 'MARK_ALL_AS_READ',
  SET_PREFERENCES: 'SET_PREFERENCES',
  SET_CRISIS_STATUS: 'SET_CRISIS_STATUS',
  CLEAR_NOTIFICATIONS: 'CLEAR_NOTIFICATIONS',
};

// Reducer
const notificationReducer = (state, action) => {
  switch (action.type) {
    case NOTIFICATION_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case NOTIFICATION_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case NOTIFICATION_ACTIONS.SET_NOTIFICATIONS:
      return {
        ...state,
        notifications: action.payload,
        unreadCount: action.payload.filter(n => !n.read).length,
        isLoading: false,
        error: null,
      };

    case NOTIFICATION_ACTIONS.ADD_NOTIFICATION: {
      const newNotifications = [action.payload, ...state.notifications];
      return {
        ...state,
        notifications: newNotifications,
        unreadCount: state.unreadCount + (action.payload.read ? 0 : 1),
      };
    }

    case NOTIFICATION_ACTIONS.UPDATE_NOTIFICATION: {
      const updatedNotifications = state.notifications.map(notification =>
        notification.id === action.payload.id
          ? { ...notification, ...action.payload }
          : notification
      );
      return {
        ...state,
        notifications: updatedNotifications,
        unreadCount: updatedNotifications.filter(n => !n.read).length,
      };
    }

    case NOTIFICATION_ACTIONS.REMOVE_NOTIFICATION: {
      const filteredNotifications = state.notifications.filter(
        notification => notification.id !== action.payload
      );
      return {
        ...state,
        notifications: filteredNotifications,
        unreadCount: filteredNotifications.filter(n => !n.read).length,
      };
    }

    case NOTIFICATION_ACTIONS.MARK_AS_READ: {
      const updatedNotifications = state.notifications.map(notification =>
        notification.id === action.payload
          ? { ...notification, read: true, readAt: new Date().toISOString() }
          : notification
      );
      return {
        ...state,
        notifications: updatedNotifications,
        unreadCount: updatedNotifications.filter(n => !n.read).length,
      };
    }

    case NOTIFICATION_ACTIONS.MARK_ALL_AS_READ: {
      const updatedNotifications = state.notifications.map(notification => ({
        ...notification,
        read: true,
        readAt: new Date().toISOString(),
      }));
      return {
        ...state,
        notifications: updatedNotifications,
        unreadCount: 0,
      };
    }

    case NOTIFICATION_ACTIONS.SET_PREFERENCES:
      return {
        ...state,
        preferences: { ...state.preferences, ...action.payload },
      };

    case NOTIFICATION_ACTIONS.SET_CRISIS_STATUS:
      return {
        ...state,
        hasActiveCrisis: action.payload,
      };

    case NOTIFICATION_ACTIONS.CLEAR_NOTIFICATIONS:
      return {
        ...state,
        notifications: [],
        unreadCount: 0,
      };

    default:
      return state;
  }
};

// Create context
const NotificationContext = createContext();

// NotificationProvider component
export const NotificationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);
  const { isAuthenticated, user } = useAuth();
  const { socket, isConnected } = useSocket();

  // Initialize notifications
  useEffect(() => {
    if (isAuthenticated) {
      initializeNotifications();
    }
  }, [isAuthenticated]);

  // Setup socket listeners
  useEffect(() => {
    if (isConnected && socket) {
      setupSocketListeners();
    }
  }, [isConnected, socket]);

  const initializeNotifications = async () => {
    try {
      dispatch({ type: NOTIFICATION_ACTIONS.SET_LOADING, payload: true });
      
      // Load notification preferences
      const savedPreferences = localStorage.getItem('mindbridge-notification-preferences');
      if (savedPreferences) {
        const preferences = JSON.parse(savedPreferences);
        dispatch({ type: NOTIFICATION_ACTIONS.SET_PREFERENCES, payload: preferences });
      }

      // Request notification permission
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
      }

      // Fetch existing notifications (this would be an API call)
      // const notifications = await notificationService.getNotifications();
      // dispatch({ type: NOTIFICATION_ACTIONS.SET_NOTIFICATIONS, payload: notifications });
      
      dispatch({ type: NOTIFICATION_ACTIONS.SET_LOADING, payload: false });
    } catch (error) {
      console.error('Failed to initialize notifications:', error);
      dispatch({ type: NOTIFICATION_ACTIONS.SET_ERROR, payload: error.message });
    }
  };

  const setupSocketListeners = () => {
    // Listen for new notifications
    const handleNotification = (data) => {
      const notification = {
        id: data.id || generateId(),
        type: data.type,
        title: data.title,
        message: data.message,
        data: data.data || {},
        read: false,
        timestamp: new Date().toISOString(),
        ...data,
      };

      dispatch({ type: NOTIFICATION_ACTIONS.ADD_NOTIFICATION, payload: notification });
      
      // Show appropriate notification
      if (shouldShowNotification(notification)) {
        showNotification(notification);
      }
    };

    const handleCrisisAlert = (data) => {
      dispatch({ type: NOTIFICATION_ACTIONS.SET_CRISIS_STATUS, payload: true });
      
      const crisisNotification = {
        id: generateId(),
        type: 'crisis_alert',
        title: '🚨 Crisis Support Available',
        message: 'Professional help has been notified and is standing by.',
        priority: 'critical',
        read: false,
        timestamp: new Date().toISOString(),
        data: data,
      };

      dispatch({ type: NOTIFICATION_ACTIONS.ADD_NOTIFICATION, payload: crisisNotification });
      
      // Always show crisis notifications
      showNotification(crisisNotification, { 
        persistent: true,
        sound: true,
        vibrate: true 
      });

      // Trigger custom event for crisis handling
      window.dispatchEvent(
        new CustomEvent('crisis-detected', { detail: data })
      );
    };

    const handleMatchFound = (data) => {
      if (!state.preferences.newMatches) return;

      const matchNotification = {
        id: generateId(),
        type: 'match_found',
        title: '🤝 Match Found!',
        message: 'We found someone who shares your interests and is ready to chat.',
        priority: 'high',
        read: false,
        timestamp: new Date().toISOString(),
        data: data,
      };

      dispatch({ type: NOTIFICATION_ACTIONS.ADD_NOTIFICATION, payload: matchNotification });
      showNotification(matchNotification);
    };

    const handleSystemAnnouncement = (data) => {
      const announcement = {
        id: generateId(),
        type: 'system_announcement',
        title: data.title || 'System Update',
        message: data.message,
        priority: data.priority || 'normal',
        read: false,
        timestamp: new Date().toISOString(),
        data: data,
      };

      dispatch({ type: NOTIFICATION_ACTIONS.ADD_NOTIFICATION, payload: announcement });
      
      if (data.priority === 'high' || data.priority === 'critical') {
        showNotification(announcement);
      }
    };

    // Setup socket event listeners
    socket.on('notification', handleNotification);
    socket.on('crisis-alert', handleCrisisAlert);
    socket.on('match-found', handleMatchFound);
    socket.on('system-announcement', handleSystemAnnouncement);

    // Cleanup listeners
    return () => {
      socket.off('notification', handleNotification);
      socket.off('crisis-alert', handleCrisisAlert);
      socket.off('match-found', handleMatchFound);
      socket.off('system-announcement', handleSystemAnnouncement);
    };
  };

  const shouldShowNotification = (notification) => {
    const { preferences } = state;
    
    // Always show crisis notifications
    if (notification.type === 'crisis_alert') return true;
    
    // Check preferences
    switch (notification.type) {
      case 'new_message':
        return preferences.push;
      case 'match_found':
        return preferences.newMatches;
      case 'mood_reminder':
        return preferences.reminders;
      case 'follow_up':
        return preferences.followUps;
      default:
        return preferences.push;
    }
  };

  const showNotification = (notification, options = {}) => {
    const {
      persistent = false,
      sound = state.preferences.sound,
      vibrate = false,
    } = options;

    // Show toast notification
    const toastOptions = {
      duration: persistent ? Infinity : 4000,
      position: 'top-right',
    };

    switch (notification.type) {
      case 'crisis_alert':
        toast.error(notification.message, {
          ...toastOptions,
          duration: Infinity,
          icon: '🚨',
        });
        break;
      case 'match_found':
        toast.success(notification.message, {
          ...toastOptions,
          icon: '🤝',
        });
        break;
      case 'system_announcement':
        if (notification.priority === 'high') {
          toast(notification.message, {
            ...toastOptions,
            icon: '📢',
          });
        }
        break;
      default:
        toast(notification.message, toastOptions);
    }

    // Show browser notification if permission granted
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        badge: '/badge-icon.png',
        tag: notification.type,
        requireInteraction: persistent,
        silent: !sound,
      });

      browserNotification.onclick = () => {
        window.focus();
        if (notification.data?.url) {
          window.location.href = notification.data.url;
        }
        browserNotification.close();
      };

      // Auto-close after delay if not persistent
      if (!persistent) {
        setTimeout(() => {
          browserNotification.close();
        }, 5000);
      }
    }

    // Vibrate if supported and enabled
    if (vibrate && 'vibrate' in navigator) {
      navigator.vibrate([200, 100, 200]);
    }

    // Play sound if enabled
    if (sound && state.preferences.sound) {
      playNotificationSound(notification.type);
    }
  };

  const playNotificationSound = (type) => {
    try {
      const soundMap = {
        crisis_alert: '/sounds/crisis-alert.mp3',
        match_found: '/sounds/match-found.mp3',
        new_message: '/sounds/message.mp3',
        default: '/sounds/notification.mp3',
      };

      const soundUrl = soundMap[type] || soundMap.default;
      const audio = new Audio(soundUrl);
      audio.volume = 0.3;
      audio.play().catch(() => {
        // Ignore audio play errors (browser restrictions)
      });
    } catch (error) {
      // Ignore sound errors
    }
  };

  const generateId = () => {
    return `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  // Notification actions
  const markAsRead = (notificationId) => {
    dispatch({ type: NOTIFICATION_ACTIONS.MARK_AS_READ, payload: notificationId });
  };

  const markAllAsRead = () => {
    dispatch({ type: NOTIFICATION_ACTIONS.MARK_ALL_AS_READ });
  };

  const removeNotification = (notificationId) => {
    dispatch({ type: NOTIFICATION_ACTIONS.REMOVE_NOTIFICATION, payload: notificationId });
  };

  const clearAllNotifications = () => {
    dispatch({ type: NOTIFICATION_ACTIONS.CLEAR_NOTIFICATIONS });
  };

  const updatePreferences = (newPreferences) => {
    const updatedPreferences = { ...state.preferences, ...newPreferences };
    dispatch({ type: NOTIFICATION_ACTIONS.SET_PREFERENCES, payload: updatedPreferences });
    
    // Persist preferences
    localStorage.setItem(
      'mindbridge-notification-preferences',
      JSON.stringify(updatedPreferences)
    );
  };

  const dismissCrisis = () => {
    dispatch({ type: NOTIFICATION_ACTIONS.SET_CRISIS_STATUS, payload: false });
  };

  // Manual notification creation
  const createNotification = (notificationData) => {
    const notification = {
      id: generateId(),
      read: false,
      timestamp: new Date().toISOString(),
      ...notificationData,
    };

    dispatch({ type: NOTIFICATION_ACTIONS.ADD_NOTIFICATION, payload: notification });
    
    if (shouldShowNotification(notification)) {
      showNotification(notification);
    }

    return notification;
  };

  const value = {
    // State
    ...state,
    
    // Actions
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications,
    updatePreferences,
    dismissCrisis,
    createNotification,
    
    // Helpers
    showNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export default NotificationContext;
