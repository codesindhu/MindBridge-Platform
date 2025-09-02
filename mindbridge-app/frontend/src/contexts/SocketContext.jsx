import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { tokenService } from '@/services/tokenService';

// Create context
const SocketContext = createContext();

// SocketProvider component
export const SocketProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);

  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000;

  // Initialize socket connection
  useEffect(() => {
    if (isAuthenticated && user) {
      connectSocket();
    } else {
      disconnectSocket();
    }

    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, user]);

  const connectSocket = () => {
    if (socketRef.current?.connected) {
      return;
    }

    const token = tokenService.getAccessToken();
    if (!token) {
      setConnectionError('No authentication token available');
      return;
    }

    try {
      const socketUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
      
      socketRef.current = io(socketUrl, {
        auth: {
          token,
          userId: user?.id,
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        reconnection: true,
        reconnectionAttempts: maxReconnectAttempts,
        reconnectionDelay,
        autoConnect: true,
      });

      setupSocketListeners();
    } catch (error) {
      console.error('Socket connection error:', error);
      setConnectionError(error.message);
    }
  };

  const disconnectSocket = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    
    setIsConnected(false);
    setConnectionError(null);
    setReconnectAttempts(0);
  };

  const setupSocketListeners = () => {
    const socket = socketRef.current;
    if (!socket) return;

    // Connection events
    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      setIsConnected(true);
      setConnectionError(null);
      setReconnectAttempts(0);
      
      // Join user room for personal notifications
      socket.emit('join-user-room', user?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      setIsConnected(false);
      
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, need to reconnect manually
        socket.connect();
      }
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setConnectionError(error.message);
      setReconnectAttempts(prev => prev + 1);
      
      if (reconnectAttempts >= maxReconnectAttempts) {
        setConnectionError('Failed to connect after multiple attempts');
      }
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log('Socket reconnected after', attemptNumber, 'attempts');
      setIsConnected(true);
      setConnectionError(null);
      setReconnectAttempts(0);
    });

    socket.on('reconnect_error', (error) => {
      console.error('Socket reconnection error:', error);
      setConnectionError('Reconnection failed');
    });

    socket.on('reconnect_failed', () => {
      console.error('Socket reconnection failed permanently');
      setConnectionError('Unable to reconnect to server');
    });

    // Authentication events
    socket.on('auth-error', (error) => {
      console.error('Socket authentication error:', error);
      setConnectionError('Authentication failed');
      disconnectSocket();
    });

    // Chat events
    socket.on('new-message', (data) => {
      // This will be handled by chat-specific components
      window.dispatchEvent(new CustomEvent('socket-new-message', { detail: data }));
    });

    socket.on('user-typing', (data) => {
      window.dispatchEvent(new CustomEvent('socket-user-typing', { detail: data }));
    });

    socket.on('user-stopped-typing', (data) => {
      window.dispatchEvent(new CustomEvent('socket-user-stopped-typing', { detail: data }));
    });

    socket.on('user-joined-room', (data) => {
      window.dispatchEvent(new CustomEvent('socket-user-joined', { detail: data }));
    });

    socket.on('user-left-room', (data) => {
      window.dispatchEvent(new CustomEvent('socket-user-left', { detail: data }));
    });

    // Crisis events
    socket.on('crisis-alert', (data) => {
      window.dispatchEvent(new CustomEvent('socket-crisis-alert', { detail: data }));
    });

    socket.on('crisis-response', (data) => {
      window.dispatchEvent(new CustomEvent('socket-crisis-response', { detail: data }));
    });

    // Notification events
    socket.on('notification', (data) => {
      window.dispatchEvent(new CustomEvent('socket-notification', { detail: data }));
    });

    // System events
    socket.on('system-announcement', (data) => {
      window.dispatchEvent(new CustomEvent('socket-system-announcement', { detail: data }));
    });

    socket.on('user-status-changed', (data) => {
      window.dispatchEvent(new CustomEvent('socket-user-status-changed', { detail: data }));
    });
  };

  // Socket emit helpers
  const emit = (event, data) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
      return true;
    }
    console.warn('Socket not connected, cannot emit:', event);
    return false;
  };

  const joinRoom = (roomId) => {
    return emit('join-room', { roomId });
  };

  const leaveRoom = (roomId) => {
    return emit('leave-room', { roomId });
  };

  const sendMessage = (roomId, message) => {
    return emit('send-message', { roomId, message });
  };

  const startTyping = (roomId) => {
    return emit('typing-start', { roomId });
  };

  const stopTyping = (roomId) => {
    return emit('typing-stop', { roomId });
  };

  const updateUserStatus = (status) => {
    return emit('user-status-update', { status });
  };

  const reportCrisis = (data) => {
    return emit('report-crisis', data);
  };

  // Socket listener helpers
  const addEventListener = (event, callback) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
    }
  };

  const removeEventListener = (event, callback) => {
    if (socketRef.current) {
      socketRef.current.off(event, callback);
    }
  };

  // Reconnect manually
  const reconnect = () => {
    if (socketRef.current && !socketRef.current.connected) {
      setReconnectAttempts(0);
      setConnectionError(null);
      socketRef.current.connect();
    }
  };

  const value = {
    // State
    socket: socketRef.current,
    isConnected,
    connectionError,
    reconnectAttempts,
    
    // Actions
    connectSocket,
    disconnectSocket,
    reconnect,
    
    // Emit helpers
    emit,
    joinRoom,
    leaveRoom,
    sendMessage,
    startTyping,
    stopTyping,
    updateUserStatus,
    reportCrisis,
    
    // Listener helpers
    addEventListener,
    removeEventListener,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

// Custom hook
export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;
