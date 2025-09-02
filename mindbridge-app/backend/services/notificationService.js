const logger = require('../utils/logger');
const emailService = require('./emailService');

class NotificationService {
  constructor() {
    this.notificationQueue = [];
    this.subscribers = new Map(); // WebSocket connections
    this.templates = {
      crisis_alert: {
        title: '🚨 Crisis Alert',
        priority: 'critical',
        sound: true
      },
      new_message: {
        title: '💬 New Message',
        priority: 'normal',
        sound: false
      },
      match_found: {
        title: '🤝 Match Found',
        priority: 'high',
        sound: true
      },
      session_reminder: {
        title: '⏰ Session Reminder',
        priority: 'normal',
        sound: false
      },
      mood_reminder: {
        title: '📊 Mood Check-in',
        priority: 'low',
        sound: false
      }
    };
  }

  /**
   * Send notification to user
   * @param {string} userId - User ID
   * @param {Object} notification - Notification data
   */
  async sendNotification(userId, notification) {
    try {
      const User = require('../models/User');
      const user = await User.findById(userId);
      
      if (!user) {
        logger.error(`User not found for notification: ${userId}`);
        return;
      }

      // Prepare notification
      const preparedNotification = this.prepareNotification(notification);
      
      // Send via different channels based on user preferences and priority
      const promises = [];

      // Real-time notification (WebSocket)
      if (this.subscribers.has(userId)) {
        promises.push(this.sendRealTimeNotification(userId, preparedNotification));
      }

      // Email notification
      if (this.shouldSendEmail(user, preparedNotification)) {
        promises.push(this.sendEmailNotification(user, preparedNotification));
      }

      // Push notification (mobile)
      if (this.shouldSendPush(user, preparedNotification)) {
        promises.push(this.sendPushNotification(user, preparedNotification));
      }

      // SMS for critical alerts
      if (preparedNotification.priority === 'critical') {
        promises.push(this.sendSMSNotification(user, preparedNotification));
      }

      await Promise.all(promises);
      
      // Log notification
      this.logNotification(userId, preparedNotification);

    } catch (error) {
      logger.error('Error sending notification:', error);
    }
  }

  /**
   * Send crisis alert to response team
   * @param {Object} crisisAlert - Crisis alert data
   */
  async sendCrisisAlert(crisisAlert) {
    try {
      const notification = {
        type: 'crisis_alert',
        title: '🚨 Crisis Alert - Immediate Attention Required',
        message: `Crisis detected for user in room ${crisisAlert.roomId}`,
        data: {
          alertId: crisisAlert._id,
          userId: crisisAlert.userId,
          roomId: crisisAlert.roomId,
          severity: crisisAlert.severity,
          crisisScore: crisisAlert.sentimentData?.crisisScore,
          indicators: crisisAlert.sentimentData?.indicators || []
        },
        priority: 'critical',
        requiresAction: true,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
      };

      // Send to all online moderators and admins
      const User = require('../models/User');
      const responders = await User.find({
        role: { $in: ['moderator', 'admin'] },
        status: { $in: ['online', 'away'] },
        'preferences.notifications.crisis': true
      });

      const promises = responders.map(responder => 
        this.sendNotification(responder._id, notification)
      );

      await Promise.all(promises);

      // Also send to crisis response team email
      await this.sendCrisisEmailAlert(crisisAlert);

      logger.info(`Crisis alert sent to ${responders.length} responders`);

    } catch (error) {
      logger.error('Error sending crisis alert:', error);
    }
  }

  /**
   * Send match found notification
   * @param {string} userId - User ID
   * @param {Object} matchData - Match information
   */
  async sendMatchNotification(userId, matchData) {
    const notification = {
      type: 'match_found',
      title: '🤝 Perfect Match Found!',
      message: `We found someone who shares your interests and is ready to chat`,
      data: {
        matchId: matchData.matchId,
        roomId: matchData.roomId,
        compatibility: matchData.compatibility,
        commonTopics: matchData.commonTopics
      },
      priority: 'high',
      actionUrl: `/chat/${matchData.roomId}`,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    };

    await this.sendNotification(userId, notification);
  }

  /**
   * Send mood reminder notification
   * @param {string} userId - User ID
   */
  async sendMoodReminder(userId) {
    const notification = {
      type: 'mood_reminder',
      title: '📊 Daily Mood Check-in',
      message: `How are you feeling today? Track your mood to better understand your patterns`,
      data: {},
      priority: 'low',
      actionUrl: '/mood',
      scheduledFor: new Date()
    };

    await this.sendNotification(userId, notification);
  }

  /**
   * Send batch notifications
   * @param {Array} notifications - Array of {userId, notification} objects
   */
  async sendBatchNotifications(notifications) {
    const batchSize = 100;
    
    for (let i = 0; i < notifications.length; i += batchSize) {
      const batch = notifications.slice(i, i + batchSize);
      const promises = batch.map(({ userId, notification }) => 
        this.sendNotification(userId, notification)
      );
      
      await Promise.all(promises);
      
      // Small delay between batches to avoid overwhelming the system
      if (i + batchSize < notifications.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
  }

  /**
   * Subscribe user to real-time notifications
   * @param {string} userId - User ID
   * @param {Object} socket - WebSocket connection
   */
  subscribeToNotifications(userId, socket) {
    this.subscribers.set(userId, socket);
    
    socket.on('disconnect', () => {
      this.subscribers.delete(userId);
    });

    socket.on('notification_read', (data) => {
      this.markNotificationAsRead(userId, data.notificationId);
    });

    logger.info(`User ${userId} subscribed to real-time notifications`);
  }

  /**
   * Send real-time notification via WebSocket
   * @param {string} userId - User ID
   * @param {Object} notification - Notification data
   */
  async sendRealTimeNotification(userId, notification) {
    try {
      const socket = this.subscribers.get(userId);
      if (socket && socket.connected) {
        socket.emit('notification', {
          id: this.generateNotificationId(),
          ...notification,
          timestamp: new Date(),
          read: false
        });
        return true;
      }
      return false;
    } catch (error) {
      logger.error('Error sending real-time notification:', error);
      return false;
    }
  }

  /**
   * Send email notification
   * @param {Object} user - User object
   * @param {Object} notification - Notification data
   */
  async sendEmailNotification(user, notification) {
    try {
      const emailData = {
        to: user.email,
        subject: notification.title,
        template: 'notification',
        data: {
          username: user.username,
          title: notification.title,
          message: notification.message,
          actionUrl: notification.actionUrl ? 
            `${process.env.CLIENT_URL}${notification.actionUrl}` : null,
          priority: notification.priority,
          data: notification.data
        }
      };

      await emailService.sendEmail(emailData);
      return true;
    } catch (error) {
      logger.error('Error sending email notification:', error);
      return false;
    }
  }

  /**
   * Send push notification (placeholder for mobile push service)
   * @param {Object} user - User object
   * @param {Object} notification - Notification data
   */
  async sendPushNotification(user, notification) {
    try {
      // This would integrate with a service like Firebase Cloud Messaging
      // or Apple Push Notification Service
      
      const pushData = {
        title: notification.title,
        body: notification.message,
        icon: '/icons/notification.png',
        badge: '/icons/badge.png',
        data: {
          url: notification.actionUrl,
          priority: notification.priority,
          ...notification.data
        }
      };

      // Placeholder for actual push notification service
      logger.info(`Push notification sent to user ${user._id}:`, pushData);
      
      return true;
    } catch (error) {
      logger.error('Error sending push notification:', error);
      return false;
    }
  }

  /**
   * Send SMS notification for critical alerts
   * @param {Object} user - User object
   * @param {Object} notification - Notification data
   */
  async sendSMSNotification(user, notification) {
    try {
      // This would integrate with an SMS service like Twilio
      if (!user.profile?.phone) {
        return false;
      }

      const smsMessage = `${notification.title}: ${notification.message}`;
      
      // Placeholder for actual SMS service
      logger.info(`SMS sent to user ${user._id} at ${user.profile.phone}:`, smsMessage);
      
      return true;
    } catch (error) {
      logger.error('Error sending SMS notification:', error);
      return false;
    }
  }

  /**
   * Send crisis alert email to response team
   * @param {Object} crisisAlert - Crisis alert data
   */
  async sendCrisisEmailAlert(crisisAlert) {
    try {
      const emailData = {
        to: process.env.CRISIS_TEAM_EMAIL || 'crisis@mindbridge.com',
        subject: `🚨 CRISIS ALERT - Immediate Attention Required`,
        template: 'crisis_alert',
        data: {
          alertId: crisisAlert._id,
          severity: crisisAlert.severity,
          roomId: crisisAlert.roomId,
          crisisScore: crisisAlert.sentimentData?.crisisScore,
          indicators: crisisAlert.sentimentData?.indicators?.join(', '),
          messagePreview: crisisAlert.messageContent?.substring(0, 200),
          timestamp: crisisAlert.createdAt,
          dashboardUrl: `${process.env.ADMIN_URL}/crisis-alerts/${crisisAlert._id}`
        }
      };

      await emailService.sendEmail(emailData);
    } catch (error) {
      logger.error('Error sending crisis email alert:', error);
    }
  }

  /**
   * Prepare notification with template and default values
   * @param {Object} notification - Raw notification data
   * @returns {Object} Prepared notification
   */
  prepareNotification(notification) {
    const template = this.templates[notification.type] || {};
    
    return {
      id: this.generateNotificationId(),
      type: notification.type,
      title: notification.title || template.title || 'Notification',
      message: notification.message || '',
      data: notification.data || {},
      priority: notification.priority || template.priority || 'normal',
      sound: notification.sound ?? template.sound ?? false,
      actionUrl: notification.actionUrl,
      requiresAction: notification.requiresAction || false,
      expiresAt: notification.expiresAt,
      scheduledFor: notification.scheduledFor || new Date(),
      createdAt: new Date()
    };
  }

  /**
   * Determine if email notification should be sent
   * @param {Object} user - User object
   * @param {Object} notification - Notification data
   * @returns {boolean}
   */
  shouldSendEmail(user, notification) {
    if (!user.preferences?.notifications?.email) return false;
    
    // Always send crisis alerts
    if (notification.priority === 'critical') return true;
    
    // Send high priority notifications
    if (notification.priority === 'high') return true;
    
    // Check user's email notification preferences
    if (notification.type === 'mood_reminder' && !user.preferences.notifications.reminders) {
      return false;
    }
    
    return true;
  }

  /**
   * Determine if push notification should be sent
   * @param {Object} user - User object
   * @param {Object} notification - Notification data
   * @returns {boolean}
   */
  shouldSendPush(user, notification) {
    if (!user.preferences?.notifications?.push) return false;
    
    // Always send crisis alerts
    if (notification.priority === 'critical') return true;
    
    // Send if user is offline (not receiving real-time notifications)
    if (user.status === 'offline') return true;
    
    return notification.priority === 'high';
  }

  /**
   * Log notification for analytics
   * @param {string} userId - User ID
   * @param {Object} notification - Notification data
   */
  logNotification(userId, notification) {
    try {
      // This would typically store in a separate notifications collection
      // or analytics service for tracking delivery rates, engagement, etc.
      
      logger.info('Notification sent:', {
        userId,
        type: notification.type,
        priority: notification.priority,
        timestamp: notification.createdAt
      });
    } catch (error) {
      logger.error('Error logging notification:', error);
    }
  }

  /**
   * Mark notification as read
   * @param {string} userId - User ID
   * @param {string} notificationId - Notification ID
   */
  markNotificationAsRead(userId, notificationId) {
    try {
      // This would update the notification status in the database
      logger.info(`Notification ${notificationId} marked as read by user ${userId}`);
    } catch (error) {
      logger.error('Error marking notification as read:', error);
    }
  }

  /**
   * Generate unique notification ID
   * @returns {string}
   */
  generateNotificationId() {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Clean up expired notifications and connections
   */
  async cleanup() {
    try {
      // Remove expired notifications from queue
      const now = new Date();
      this.notificationQueue = this.notificationQueue.filter(
        notification => !notification.expiresAt || notification.expiresAt > now
      );

      // Remove disconnected WebSocket connections
      for (const [userId, socket] of this.subscribers.entries()) {
        if (!socket.connected) {
          this.subscribers.delete(userId);
        }
      }

      logger.info('Notification service cleanup completed');
    } catch (error) {
      logger.error('Error during notification cleanup:', error);
    }
  }

  /**
   * Get notification statistics
   * @param {number} days - Number of days to analyze
   * @returns {Object} Notification statistics
   */
  async getNotificationStats(days = 30) {
    try {
      // This would query a notifications collection in production
      return {
        totalSent: 0,
        deliveryRate: 0,
        openRate: 0,
        clickRate: 0,
        byType: {},
        byPriority: {}
      };
    } catch (error) {
      logger.error('Error getting notification stats:', error);
      return null;
    }
  }
}

// Start cleanup interval
const notificationService = new NotificationService();

// Clean up every 5 minutes
setInterval(() => {
  notificationService.cleanup();
}, 5 * 60 * 1000);

module.exports = notificationService;
