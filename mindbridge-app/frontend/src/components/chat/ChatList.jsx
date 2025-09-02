import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  ChatBubbleLeftRightIcon,
  UsersIcon,
  ExclamationTriangleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const ChatList = ({ selectedChatId, onChatSelect, className }) => {
  const { user } = useAuthStore();
  const { 
    userChats, 
    availableRooms,
    isLoading, 
    fetchUserChats, 
    fetchAvailableRooms,
    joinRoom
  } = useChatStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('my-chats');
  const [filteredChats, setFilteredChats] = useState([]);

  useEffect(() => {
    fetchUserChats();
    if (activeTab === 'available') {
      fetchAvailableRooms();
    }
  }, [fetchUserChats, fetchAvailableRooms, activeTab]);

  useEffect(() => {
    const chatsToFilter = activeTab === 'my-chats' ? userChats : availableRooms;
    
    if (!searchQuery.trim()) {
      setFilteredChats(chatsToFilter);
    } else {
      const filtered = chatsToFilter.filter(chat =>
        chat.topic?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.participants?.some(p => 
          p.username?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      setFilteredChats(filtered);
    }
  }, [userChats, availableRooms, searchQuery, activeTab]);

  const handleJoinRoom = async (roomId) => {
    try {
      await joinRoom(roomId);
      onChatSelect?.(roomId);
    } catch (error) {
      console.error('Failed to join room:', error);
    }
  };

  const getLastMessagePreview = (chat) => {
    if (!chat.lastMessage) return 'No messages yet';
    
    const content = chat.lastMessage.content;
    if (content.length > 50) {
      return content.substring(0, 50) + '...';
    }
    return content;
  };

  const getChatIcon = (chat) => {
    if (chat.type === 'group_support') {
      return <UsersIcon className="w-5 h-5" />;
    }
    if (chat.priority === 'critical' || chat.crisis?.hasActiveCrisis) {
      return <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />;
    }
    return <ChatBubbleLeftRightIcon className="w-5 h-5" />;
  };

  const ChatItem = ({ chat, isAvailable = false }) => {
    const isActive = selectedChatId === chat.roomId;
    const hasUnreadMessages = chat.unreadCount > 0;
    
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ scale: 1.02 }}
        className={clsx(
          'p-4 border rounded-lg cursor-pointer transition-all duration-200',
          isActive
            ? 'border-primary-500 bg-primary-50 shadow-md'
            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50',
          hasUnreadMessages && 'border-l-4 border-l-primary-500'
        )}
        onClick={() => isAvailable ? handleJoinRoom(chat.roomId) : onChatSelect?.(chat.roomId)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1 min-w-0">
            {/* Chat Icon */}
            <div className={clsx(
              'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
              chat.priority === 'critical' 
                ? 'bg-red-100 text-red-600' 
                : 'bg-gray-100 text-gray-600'
            )}>
              {getChatIcon(chat)}
            </div>

            {/* Chat Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h3 className={clsx(
                  'font-medium truncate',
                  hasUnreadMessages ? 'text-gray-900' : 'text-gray-700'
                )}>
                  {chat.topic || 'General Support'}
                </h3>
                
                {/* Unread Badge */}
                {hasUnreadMessages && (
                  <span className="flex-shrink-0 w-5 h-5 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">
                    {chat.unreadCount > 9 ? '9+' : chat.unreadCount}
                  </span>
                )}
              </div>

              {/* Last Message or Participant Count */}
              <p className="text-sm text-gray-600 truncate mb-2">
                {isAvailable ? (
                  <span className="flex items-center">
                    <UsersIcon className="w-4 h-4 mr-1" />
                    {chat.activeParticipantsCount} participant(s)
                  </span>
                ) : (
                  getLastMessagePreview(chat)
                )}
              </p>

              {/* Metadata */}
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center space-x-2">
                  {/* Status Indicator */}
                  <div className={clsx(
                    'w-2 h-2 rounded-full',
                    chat.status === 'active' ? 'bg-green-400' : 'bg-gray-400'
                  )} />
                  
                  <span className="capitalize">{chat.status}</span>
                  
                  {/* Crisis Indicator */}
                  {chat.crisis?.hasActiveCrisis && (
                    <span className="flex items-center text-red-600 font-medium">
                      <ExclamationTriangleIcon className="w-3 h-3 mr-1" />
                      Crisis
                    </span>
                  )}
                </div>

                {/* Timestamp */}
                <span className="flex items-center">
                  <ClockIcon className="w-3 h-3 mr-1" />
                  {chat.lastMessage 
                    ? formatDistanceToNow(new Date(chat.lastMessage.timestamp), { addSuffix: true })
                    : formatDistanceToNow(new Date(chat.createdAt), { addSuffix: true })
                  }
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Preview for Active */}
        {isActive && !isAvailable && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3 pt-3 border-t border-primary-200"
          >
            <div className="text-xs text-primary-700">
              <div className="flex items-center justify-between mb-1">
                <span>Participants: {chat.participants?.length || 0}</span>
                <span>Messages: {chat.analytics?.totalMessages || 0}</span>
              </div>
              
              {chat.topic && chat.topic !== 'general' && (
                <div className="flex flex-wrap gap-1 mt-2">
                  <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs">
                    {chat.topic}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </motion.div>
    );
  };

  return (
    <div className={clsx('bg-white border-r border-gray-200 flex flex-col', className)}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-gray-900">
            Support Chats
          </h1>
          <Link to="/chat/new">
            <Button size="sm" leftIcon={<PlusIcon className="w-4 h-4" />}>
              New Chat
            </Button>
          </Link>
        </div>

        {/* Search */}
        <Input
          placeholder="Search chats..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<MagnifyingGlassIcon className="w-4 h-4" />}
          size="sm"
        />

        {/* Tabs */}
        <div className="flex space-x-1 mt-4 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('my-chats')}
            className={clsx(
              'flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors duration-200',
              activeTab === 'my-chats'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            My Chats ({userChats.length})
          </button>
          <button
            onClick={() => setActiveTab('available')}
            className={clsx(
              'flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors duration-200',
              activeTab === 'available'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            Available ({availableRooms.length})
          </button>
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredChats.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ChatBubbleLeftRightIcon className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {activeTab === 'my-chats' ? 'No chats yet' : 'No available chats'}
            </h3>
            <p className="text-gray-600 mb-4">
              {activeTab === 'my-chats' 
                ? 'Start a conversation to connect with peer supporters'
                : 'Check back later for available support rooms'
              }
            </p>
            {activeTab === 'my-chats' && (
              <Link to="/chat/new">
                <Button variant="primary">
                  Start Your First Chat
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <AnimatePresence>
            {filteredChats.map((chat) => (
              <ChatItem
                key={chat.roomId}
                chat={chat}
                isAvailable={activeTab === 'available'}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default ChatList;
