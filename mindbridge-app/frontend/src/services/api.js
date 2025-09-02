import axios from 'axios';
import { tokenService } from './storage';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = tokenService.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add request ID for tracking
    config.headers['X-Request-ID'] = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Add timestamp
    config.metadata = { startTime: Date.now() };
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling and token refresh
api.interceptors.response.use(
  (response) => {
    // Log response time in development
    if (process.env.NODE_ENV === 'development') {
      const duration = Date.now() - response.config.metadata.startTime;
      console.log(`API ${response.config.method?.toUpperCase()} ${response.config.url} - ${duration}ms`);
    }
    
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message);
      return Promise.reject({
        message: 'Network error. Please check your connection.',
        code: 'NETWORK_ERROR',
        originalError: error,
      });
    }

    const { status } = error.response;

    // Handle 401 Unauthorized
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = tokenService.getRefreshToken();
        
        if (refreshToken) {
          // Attempt to refresh token
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          if (response.data.success) {
            const { token, refreshToken: newRefreshToken } = response.data.data;
            
            tokenService.setTokens({
              accessToken: token,
              refreshToken: newRefreshToken,
            });

            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
      }

      // Clear invalid tokens and redirect to login
      tokenService.clearTokens();
      window.location.href = '/login';
      return Promise.reject({
        message: 'Session expired. Please log in again.',
        code: 'SESSION_EXPIRED',
      });
    }

    // Handle 403 Forbidden
    if (status === 403) {
      return Promise.reject({
        message: 'Access denied. You do not have permission to perform this action.',
        code: 'ACCESS_DENIED',
        originalError: error,
      });
    }

    // Handle 429 Rate Limited
    if (status === 429) {
      const retryAfter = error.response.headers['retry-after'];
      return Promise.reject({
        message: `Rate limit exceeded. Please try again ${retryAfter ? `in ${retryAfter} seconds` : 'later'}.`,
        code: 'RATE_LIMITED',
        retryAfter: retryAfter ? parseInt(retryAfter) : null,
        originalError: error,
      });
    }

    // Handle server errors (5xx)
    if (status >= 500) {
      return Promise.reject({
        message: 'Server error. Please try again later.',
        code: 'SERVER_ERROR',
        status,
        originalError: error,
      });
    }

    // Handle client errors (4xx)
    const errorData = error.response.data;
    return Promise.reject({
      message: errorData.message || 'Request failed',
      code: errorData.code || 'CLIENT_ERROR',
      status,
      errors: errorData.errors || [],
      originalError: error,
    });
  }
);

// API Methods
export const authAPI = {
  // Authentication
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  
  // Profile
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.patch('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  uploadAvatar: (formData) => api.post('/auth/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  
  // Password Reset
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  
  // Email Verification
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
  resendVerification: () => api.post('/auth/resend-verification'),
};

export const chatAPI = {
  // Chat Rooms
  getRooms: (params = {}) => api.get('/chat/rooms', { params }),
  createRoom: (data) => api.post('/chat/rooms', data),
  joinRoom: (roomId) => api.post(`/chat/rooms/${roomId}/join`),
  leaveRoom: (roomId) => api.post(`/chat/rooms/${roomId}/leave`),
  getRoomDetails: (roomId) => api.get(`/chat/rooms/${roomId}`),
  
  // Messages
  getMessages: (roomId, params = {}) => api.get(`/chat/rooms/${roomId}/messages`, { params }),
  sendMessage: (roomId, data) => api.post(`/chat/rooms/${roomId}/messages`, data),
  deleteMessage: (roomId, messageId) => api.delete(`/chat/rooms/${roomId}/messages/${messageId}`),
  editMessage: (roomId, messageId, data) => api.patch(`/chat/rooms/${roomId}/messages/${messageId}`, data),
  
  // Reactions
  addReaction: (roomId, messageId, emoji) => api.post(`/chat/rooms/${roomId}/messages/${messageId}/reactions`, { emoji }),
  removeReaction: (roomId, messageId, reactionId) => api.delete(`/chat/rooms/${roomId}/messages/${messageId}/reactions/${reactionId}`),
  
  // Reporting
  reportMessage: (roomId, messageId, reason) => api.post(`/chat/rooms/${roomId}/messages/${messageId}/report`, { reason }),
  reportUser: (userId, reason) => api.post('/chat/report-user', { userId, reason }),
};

export const moodAPI = {
  // Mood Entries
  getEntries: (params = {}) => api.get('/mood/entries', { params }),
  createEntry: (data) => api.post('/mood/entries', data),
  updateEntry: (entryId, data) => api.patch(`/mood/entries/${entryId}`, data),
  deleteEntry: (entryId) => api.delete(`/mood/entries/${entryId}`),
  
  // Analytics
  getAnalytics: (params = {}) => api.get('/mood/analytics', { params }),
  getInsights: () => api.get('/mood/insights'),
  getTrends: (params = {}) => api.get('/mood/trends', { params }),
};

export const crisisAPI = {
  // Crisis Alerts
  getAlerts: (params = {}) => api.get('/crisis/alerts', { params }),
  createAlert: (data) => api.post('/crisis/alerts', data),
  respondToAlert: (alertId) => api.post(`/crisis/alerts/${alertId}/respond`),
  resolveAlert: (alertId, data) => api.patch(`/crisis/alerts/${alertId}/resolve`, data),
  
  // Crisis Resources
  getResources: () => api.get('/crisis/resources'),
  getHotlines: (location) => api.get('/crisis/hotlines', { params: { location } }),
  
  // Crisis Support
  requestSupport: (data) => api.post('/crisis/support', data),
  getSupportStatus: () => api.get('/crisis/support/status'),
};

export const adminAPI = {
  // Platform Analytics
  getPlatformStats: (params = {}) => api.get('/admin/stats', { params }),
  getUserStats: (params = {}) => api.get('/admin/users/stats', { params }),
  getCrisisStats: (params = {}) => api.get('/admin/crisis/stats', { params }),
  
  // User Management
  getUsers: (params = {}) => api.get('/admin/users', { params }),
  getUser: (userId) => api.get(`/admin/users/${userId}`),
  updateUser: (userId, data) => api.patch(`/admin/users/${userId}`, data),
  suspendUser: (userId, data) => api.post(`/admin/users/${userId}/suspend`, data),
  unsuspendUser: (userId) => api.post(`/admin/users/${userId}/unsuspend`),
  banUser: (userId, data) => api.post(`/admin/users/${userId}/ban`, data),
  
  // Content Moderation
  getModerationQueue: (params = {}) => api.get('/admin/moderation', { params }),
  moderateContent: (contentId, action, reason) => api.post(`/admin/moderation/${contentId}`, { action, reason }),
  
  // System Management
  getSystemHealth: () => api.get('/admin/system/health'),
  getSystemLogs: (params = {}) => api.get('/admin/system/logs', { params }),
  updateSystemSettings: (data) => api.patch('/admin/system/settings', data),
  
  // Reports
  generateReport: (type, params = {}) => api.post('/admin/reports/generate', { type, ...params }),
  getReports: (params = {}) => api.get('/admin/reports', { params }),
};

export const notificationAPI = {
  // Notifications
  getNotifications: (params = {}) => api.get('/notifications', { params }),
  markAsRead: (notificationId) => api.patch(`/notifications/${notificationId}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  deleteNotification: (notificationId) => api.delete(`/notifications/${notificationId}`),
  
  // Preferences
  getPreferences: () => api.get('/notifications/preferences'),
  updatePreferences: (data) => api.patch('/notifications/preferences', data),
  
  // Push Notifications
  subscribePush: (subscription) => api.post('/notifications/push/subscribe', subscription),
  unsubscribePush: () => api.post('/notifications/push/unsubscribe'),
};

// Utility functions
export const uploadFile = async (file, type = 'general') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);

  return api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      console.log(`Upload Progress: ${percentCompleted}%`);
    },
  });
};

export const downloadFile = async (fileId, filename) => {
  const response = await api.get(`/files/${fileId}`, {
    responseType: 'blob',
  });

  // Create blob link to download
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// Health check
export const healthCheck = () => api.get('/health');

// Search
export const search = (query, type = 'all', params = {}) => {
  return api.get('/search', {
    params: {
      q: query,
      type,
      ...params,
    },
  });
};

// Generic CRUD operations
export const createResource = (resource, data) => api.post(`/${resource}`, data);
export const getResource = (resource, id, params = {}) => api.get(`/${resource}/${id}`, { params });
export const updateResource = (resource, id, data) => api.patch(`/${resource}/${id}`, data);
export const deleteResource = (resource, id) => api.delete(`/${resource}/${id}`);
export const listResources = (resource, params = {}) => api.get(`/${resource}`, { params });

// Export the configured axios instance
export default api;

// Helper function to handle API errors consistently
export const handleApiError = (error) => {
  console.error('API Error:', error);
  
  if (error.code === 'NETWORK_ERROR') {
    return {
      success: false,
      message: 'Network error. Please check your internet connection.',
      code: 'NETWORK_ERROR',
    };
  }

  if (error.code === 'SESSION_EXPIRED') {
    return {
      success: false,
      message: 'Your session has expired. Please log in again.',
      code: 'SESSION_EXPIRED',
      action: 'redirect_login',
    };
  }

  return {
    success: false,
    message: error.message || 'An unexpected error occurred',
    code: error.code || 'UNKNOWN_ERROR',
    errors: error.errors || [],
  };
};

// Request queue for retry mechanism
class RequestQueue {
  constructor() {
    this.queue = new Map();
    this.isProcessing = false;
  }

  add(requestConfig, retryCount = 0) {
    const key = `${requestConfig.method}_${requestConfig.url}`;
    this.queue.set(key, { config: requestConfig, retryCount });
  }

  async processQueue() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    for (const [key, { config, retryCount }] of this.queue) {
      try {
        await api(config);
        this.queue.delete(key);
      } catch (error) {
        if (retryCount < 3) {
          // Exponential backoff
          const delay = Math.pow(2, retryCount) * 1000;
          setTimeout(() => {
            this.add(config, retryCount + 1);
          }, delay);
        }
        this.queue.delete(key);
      }
    }

    this.isProcessing = false;
  }
}

export const requestQueue = new RequestQueue();
