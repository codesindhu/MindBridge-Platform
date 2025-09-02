import { useContext, useCallback, useEffect, useState } from 'react';
import { SocketContext } from '@/contexts/SocketContext';
import { useAuth } from './useAuth';
import toast from 'react-hot-toast';

/**
 * Enhanced socket hook with room management and event utilities
 */
export const useSocket = () => {
  const context = useContext(SocketContext);
  const { isAuthenticated } = useAuth();

  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }

  const {
    socket,
    isConnected,
    connectionError,
    reconnectAttempts,
    connectSocket,
    disconnectSocket,
    reconnect,
    emit,
    addEventListener,
    removeEventListener,
  } = context;

  const [joinedRooms, setJoinedRooms] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState(new Map());

  // Room management
  const joinRoom = useCallback(async (roomId, roomType = 'chat') => {
    if (!isConnected || !roomId) {
      console.warn('Cannot join room: socket not connected or invalid roomId');
      return false;
    }

    try {
      const success = emit('join-room', { roomId, roomType });
      if (success) {
        setJoinedRooms(prev => new Set(prev).add(roomId));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error joining room:', error);
      return false;
    }
  }, [isConnected, emit]);

  const leaveRoom = useCallback(async (roomId) => {
    if (!isConnected || !roomId) {
      return false;
    }

    try {
      const success = emit('leave-room', { roomId });
      if (success) {
        setJoinedRooms(prev => {
          const newSet = new Set(prev);
          newSet.delete(roomId);
          return newSet;
        });
        
        // Clear typing users for this room
        setTypingUsers(prev => {
          const newMap = new Map(prev);
          newMap.delete(roomId);
          return newMap;
        });
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error leaving room:', error);
      return false;
    }
  }, [isConnected, emit]);

  // Message sending
  const sendMessage = useCallback((roomId, messageData) => {
    if (!isConnected || !roomId) {
      toast.error('Cannot send message: not connected');
      return false;
    }

    return emit('send-message', {
      roomId,
      ...messageData,
      timestamp: new Date().toISOString(),
    });
  }, [isConnected, emit]);

  // Typing indicators
  const startTyping = useCallback((roomId) => {
    if (!isConnected || !roomId) return false;
    return emit('typing-start', { roomId });
  }, [isConnected, emit]);

  const stopTyping = useCallback((roomId) => {
    if (!isConnected || !roomId) return false;
    return emit('typing-stop', { roomId });
  }, [isConnected, emit]);

  // User presence
  const updatePresence = useCallback((status = 'online', customStatus = '') => {
    if (!isConnected) return false;
    
    return emit('presence-update', {
      status,
      customStatus,
      lastActive: new Date().toISOString(),
    });
  }, [isConnected, emit]);

  // Crisis reporting
  const reportCrisis = useCallback((crisisData) => {
    if (!isConnected) {
      toast.error('Cannot report crisis: not connected to server');
      return false;
    }

    const success = emit('crisis-report', {
      ...crisisData,
      timestamp: new Date().toISOString(),
      urgent: true,
    });

    if (success) {
      toast.success('Crisis report sent. Help is on the way.');
    } else {
      toast.error('Failed to send crisis report. Please try again.');
    }

    return success;
  }, [isConnected, emit]);

  // Event listener management with cleanup
  const useSocketEvent = useCallback((event, handler, dependencies = []) => {
    useEffect(() => {
      if (socket) {
        socket.on(event, handler);
        return () => socket.off(event, handler);
      }
    }, [event, handler, socket, ...dependencies]);
  }, [socket]);

  // Typing management for rooms
  useEffect(() => {
    const handleTypingStart = (data) => {
      const { roomId, user } = data;
      setTypingUsers(prev => {
        const newMap = new Map(prev);
        const roomTypers = newMap.get(roomId) || new Set();
        roomTypers.add(user);
        newMap.set(roomId, roomTypers);
        return newMap;
      });
    };

    const handleTypingStop = (data) => {
      const { roomId, user } = data;
      setTypingUsers(prev => {
        const newMap = new Map(prev);
        const roomTypers = newMap.get(roomId);
        if (roomTypers) {
          roomTypers.delete(user);
          if (roomTypers.size === 0) {
            newMap.delete(roomId);
          } else {
            newMap.set(roomId, roomTypers);
          }
        }
        return newMap;
      });
    };

    if (socket) {
      socket.on('user-typing-start', handleTypingStart);
      socket.on('user-typing-stop', handleTypingStop);

      return () => {
        socket.off('user-typing-start', handleTypingStart);
        socket.off('user-typing-stop', handleTypingStop);
      };
    }
  }, [socket]);

  // Auto-rejoin rooms on reconnection
  useEffect(() => {
    if (isConnected && joinedRooms.size > 0) {
      joinedRooms.forEach(roomId => {
        emit('rejoin-room', { roomId });
      });
    }
  }, [isConnected, joinedRooms, emit]);

  // Connection status monitoring
  const getConnectionStatus = useCallback(() => {
    if (!isAuthenticated) return 'unauthenticated';
    if (connectionError) return 'error';
    if (isConnected) return 'connected';
    if (reconnectAttempts > 0) return 'reconnecting';
    return 'disconnected';
  }, [isAuthenticated, isConnected, connectionError, reconnectAttempts]);

  // Debug utilities (development only)
  const getDebugInfo = useCallback(() => {
    if (process.env.NODE_ENV !== 'development') return null;

    return {
      socketId: socket?.id,
      isConnected,
      connectionError,
      reconnectAttempts,
      joinedRooms: Array.from(joinedRooms),
      transport: socket?.io?.engine?.transport?.name,
    };
  }, [socket, isConnected, connectionError, reconnectAttempts, joinedRooms]);

  return {
    // Connection state
    socket,
    isConnected,
    connectionError,
    reconnectAttempts,
    
    // Connection management
    connect: connectSocket,
    disconnect: disconnectSocket,
    reconnect,
    
    // Room management
    joinRoom,
    leaveRoom,
    joinedRooms: Array.from(joinedRooms),
    
    // Messaging
    sendMessage,
    startTyping,
    stopTyping,
    
    // Presence
    updatePresence,
    
    // Crisis
    reportCrisis,
    
    // Event management
    emit,
    addEventListener,
    removeEventListener,
    useSocketEvent,
    
    // Typing indicators
    typingUsers,
    getTypingUsers: (roomId) => Array.from(typingUsers.get(roomId) || []),
    
    // Utilities
    getConnectionStatus,
    getDebugInfo,
    
    // Computed properties
    canSendMessages: isConnected && isAuthenticated,
    hasConnectionIssues: connectionError !== null || reconnectAttempts > 0,
  };
};

// Specialized hooks for common socket patterns
export const useSocketListener = (event, handler, dependencies = []) => {
  const { socket } = useSocket();

  useEffect(() => {
    if (socket) {
      socket.on(event, handler);
      return () => socket.off(event, handler);
    }
  }, [socket, event, handler, ...dependencies]);
};

export const useRoomPresence = (roomId) => {
  const { socket, isConnected, joinRoom, leaveRoom } = useSocket();
  const [participants, setParticipants] = useState([]);

  useEffect(() => {
    if (isConnected && roomId) {
      joinRoom(roomId);
      
      const handleRoomParticipants = (data) => {
        if (data.roomId === roomId) {
          setParticipants(data.participants || []);
        }
      };

      const handleUserJoined = (data) => {
        if (data.roomId === roomId) {
          setParticipants(prev => [...prev, data.user]);
        }
      };

      const handleUserLeft = (data) => {
        if (data.roomId === roomId) {
          setParticipants(prev => 
            prev.filter(p => p.id !== data.user.id)
          );
        }
      };

      socket.on('room-participants', handleRoomParticipants);
      socket.on('user-joined-room', handleUserJoined);
      socket.on('user-left-room', handleUserLeft);

      return () => {
        socket.off('room-participants', handleRoomParticipants);
        socket.off('user-joined-room', handleUserJoined);
        socket.off('user-left-room', handleUserLeft);
        leaveRoom(roomId);
      };
    }
  }, [socket, isConnected, roomId, joinRoom, leaveRoom]);

  return {
    participants,
    participantCount: participants.length,
    isInRoom: isConnected,
  };
};

export const useChatSocket = (roomId) => {
  const { 
    isConnected, 
    sendMessage, 
    startTyping, 
    stopTyping,
    getTypingUsers 
  } = useSocket();
  
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const { socket } = useSocket();

  // Handle new messages
  useSocketListener('new-message', (messageData) => {
    if (messageData.roomId === roomId) {
      setMessages(prev => [...prev, messageData]);
    }
  }, [roomId]);

  // Typing management with debounce
  const emitTyping = useCallback(() => {
    if (!isTyping && isConnected) {
      setIsTyping(true);
      startTyping(roomId);
      
      // Auto-stop typing after 3 seconds
      setTimeout(() => {
        setIsTyping(false);
        stopTyping(roomId);
      }, 3000);
    }
  }, [isTyping, isConnected, startTyping, stopTyping, roomId]);

  const sendChatMessage = useCallback((content, messageType = 'text') => {
    const messageData = {
      content,
      type: messageType,
      timestamp: new Date().toISOString(),
    };

    return sendMessage(roomId, messageData);
  }, [sendMessage, roomId]);

  return {
    messages,
    sendMessage: sendChatMessage,
    emitTyping,
    stopTyping: () => {
      setIsTyping(false);
      stopTyping(roomId);
    },
    typingUsers: getTypingUsers(roomId),
    isConnected,
  };
};

export default useSocket;
