import { io } from 'socket.io-client';
import { tokenService } from './storage';

class SocketService {
  constructor() {
    this.socket = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.listeners = new Map();
    this.roomListeners = new Map();
    this.isConnecting = false;
    this.connectionPromise = null;
  }

  /**
   * Initialize socket connection
   */
  async connect(userId = null) {
    if (this.socket?.connected) {
      return this.socket;
    }

    if (this.isConnecting) {
      return this.connectionPromise;
    }

    this.isConnecting = true;
    this.connectionPromise = this._createConnection(userId);

    try {
      await this.connectionPromise;
      return this.socket;
    } finally {
      this.isConnecting = false;
      this.connectionPromise = null;
    }
  }

  /**
   * Create socket connection with configuration
   */
  _createConnection(userId) {
    return new Promise((resolve, reject) => {
      const token = tokenService.getAccessToken();
      if (!token && userId) {
        reject(new Error('No authentication token available'));
        return;
      }

      const socketUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

      this.socket = io(socketUrl, {
        auth: {
          token,
          userId,
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
        autoConnect: true,
        forceNew: false,
      });

      // Connection event handlers
      this.socket.on('connect', () => {
        console.log('Socket connected:', this.socket.id);
        this.reconnectAttempts = 0;
        this._resubscribeListeners();
        this._rejoinRooms();
        this._emit('socket:connected', { socketId: this.socket.id });
        resolve(this.socket);
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
        this._emit('socket:disconnected', { reason });
        
        if (reason === 'io server disconnect') {
          // Server initiated disconnect, reconnect manually
          this._attemptReconnect();
        }
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        this._emit('socket:error', { error: error.message });
        
        this.reconnectAttempts++;
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          reject(new Error('Failed to connect after multiple attempts'));
        }
      });

      this.socket.on('reconnect', (attemptNumber) => {
        console.log('Socket reconnected after', attemptNumber, 'attempts');
        this.reconnectAttempts = 0;
        this._emit('socket:reconnected', { attempts: attemptNumber });
      });

      this.socket.on('reconnect_error', (error) => {
        console.error('Socket reconnection error:', error);
        this._emit('socket:reconnect_error', { error: error.message });
      });

      this.socket.on('reconnect_failed', () => {
        console.error('Socket reconnection failed permanently');
        this._emit('socket:reconnect_failed');
        reject(new Error('Reconnection failed permanently'));
      });

      // Authentication events
      this.socket.on('auth-error', (error) => {
        console.error('Socket authentication error:', error);
        this._emit('socket:auth_error', { error });
        this.disconnect();
        reject(new Error('Authentication failed'));
      });

      // Setup default event listeners
      this._setupDefaultListeners();
    });
  }

  /**
   * Setup default socket event listeners
   */
  _setupDefaultListeners() {
    // Chat events
    this.socket.on('new-message', (data) => {
      this._emit('chat:new_message', data);
    });

    this.socket.on('message-deleted', (data) => {
      this._emit('chat:message_deleted', data);
    });

    this.socket.on('message-updated', (data) => {
      this._emit('chat:message_updated', data);
    });

    this.socket.on('user-typing', (data) => {
      this._emit('chat:user_typing', data);
    });

    this.socket.on('user-stopped-typing', (data) => {
      this._emit('chat:user_stopped_typing', data);
    });

    this.socket.on('user-joined-room', (data) => {
      this._emit('chat:user_joined', data);
    });

    this.socket.on('user-left-room', (data) => {
      this._emit('chat:user_left', data);
    });

    this.socket.on('room-updated', (data) => {
      this._emit('chat:room_updated', data);
    });

    // Crisis events
    this.socket.on('crisis-alert', (data) => {
      this._emit('crisis:alert', data);
    });

    this.socket.on('crisis-response', (data) => {
      this._emit('crisis:response', data);
    });

    this.socket.on('crisis-resolved', (data) => {
      this._emit('crisis:resolved', data);
    });

    // Notification events
    this.socket.on('notification', (data) => {
      this._emit('notification:new', data);
    });

    this.socket.on('notification-read', (data) => {
      this._emit('notification:read', data);
    });

    // User presence events
    this.socket.on('user-status-changed', (data) => {
      this._emit('presence:status_changed', data);
    });

    this.socket.on('user-online', (data) => {
      this._emit('presence:user_online', data);
    });

    this.socket.on('user-offline', (data) => {
      this._emit('presence:user_offline', data);
    });

    // System events
    this.socket.on('system-announcement', (data) => {
      this._emit('system:announcement', data);
    });

    this.socket.on('maintenance-mode', (data) => {
      this._emit('system:maintenance', data);
    });
  }

  /**
   * Disconnect socket
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
    this.roomListeners.clear();
    this.reconnectAttempts = 0;
  }

  /**
   * Emit event to server
   */
  emit(event, data = {}, callback = null) {
    if (!this.socket?.connected) {
      console.warn('Socket not connected, cannot emit:', event);
      return false;
    }

    if (callback) {
      this.socket.emit(event, data, callback);
    } else {
      this.socket.emit(event, data);
    }
    
    return true;
  }

  /**
   * Listen to socket events
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  /**
   * Remove event listener
   */
  off(event, callback = null) {
    if (callback) {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        eventListeners.delete(callback);
        if (eventListeners.size === 0) {
          this.listeners.delete(event);
        }
      }
      
      if (this.socket) {
        this.socket.off(event, callback);
      }
    } else {
      this.listeners.delete(event);
      if (this.socket) {
        this.socket.removeAllListeners(event);
      }
    }
  }

  /**
   * Join a chat room
   */
  joinRoom(roomId, roomType = 'chat') {
    if (!roomId) return false;

    const success = this.emit('join-room', { roomId, roomType });
    if (success) {
      this._trackRoom(roomId);
    }
    return success;
  }

  /**
   * Leave a chat room
   */
  leaveRoom(roomId) {
    if (!roomId) return false;

    const success = this.emit('leave-room', { roomId });
    if (success) {
      this._untrackRoom(roomId);
    }
    return success;
  }

  /**
   * Send message to room
   */
  sendMessage(roomId, messageData) {
    return this.emit('send-message', {
      roomId,
      ...messageData,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Start typing in room
   */
  startTyping(roomId) {
    return this.emit('typing-start', { roomId });
  }

  /**
   * Stop typing in room
   */
  stopTyping(roomId) {
    return this.emit('typing-stop', { roomId });
  }

  /**
   * Update user presence status
   */
  updatePresence(status = 'online', customStatus = '') {
    return this.emit('presence-update', {
      status,
      customStatus,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Report a crisis
   */
  reportCrisis(crisisData) {
    return this.emit('crisis-report', {
      ...crisisData,
      timestamp: new Date().toISOString(),
      severity: crisisData.severity || 'medium',
    });
  }

  /**
   * Respond to crisis alert (admin/moderator)
   */
  respondToCrisis(alertId, responseData = {}) {
    return this.emit('crisis-respond', {
      alertId,
      ...responseData,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Send reaction to message
   */
  addReaction(roomId, messageId, emoji) {
    return this.emit('add-reaction', {
      roomId,
      messageId,
      emoji,
    });
  }

  /**
   * Remove reaction from message
   */
  removeReaction(roomId, messageId, reactionId) {
    return this.emit('remove-reaction', {
      roomId,
      messageId,
      reactionId,
    });
  }

  /**
   * Get connection status
   */
  getStatus() {
    return {
      connected: this.socket?.connected || false,
      connecting: this.isConnecting,
      socketId: this.socket?.id || null,
      transport: this.socket?.io?.engine?.transport?.name || null,
      reconnectAttempts: this.reconnectAttempts,
    };
  }

  /**
   * Internal methods
   */
  _emit(event, data) {
    // Emit to internal listeners (e.g., React components)
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in socket event listener for ${event}:`, error);
        }
      });
    }

    // Also dispatch as window event for compatibility
    window.dispatchEvent(new CustomEvent(`socket-${event.replace(':', '-')}`, {
      detail: data
    }));
  }

  _resubscribeListeners() {
    // Re-subscribe all event listeners after reconnection
    for (const [event, callbacks] of this.listeners) {
      callbacks.forEach(callback => {
        this.socket.on(event, callback);
      });
    }
  }

  _rejoinRooms() {
    // Re-join all tracked rooms after reconnection
    for (const roomId of this.roomListeners.keys()) {
      this.emit('rejoin-room', { roomId });
    }
  }

  _trackRoom(roomId) {
    if (!this.roomListeners.has(roomId)) {
      this.roomListeners.set(roomId, new Set());
    }
  }

  _untrackRoom(roomId) {
    this.roomListeners.delete(roomId);
  }

  _attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        if (!this.socket?.connected) {
          this.socket?.connect();
        }
      }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
    }
  }
}

// Create singleton instance
export const socketService = new SocketService();

// Export methods for easier use
export const {
  connect,
  disconnect,
  emit,
  on,
  off,
  joinRoom,
  leaveRoom,
  sendMessage,
  startTyping,
  stopTyping,
  updatePresence,
  reportCrisis,
  respondToCrisis,
  addReaction,
  removeReaction,
  getStatus,
} = socketService;

export default socketService;
