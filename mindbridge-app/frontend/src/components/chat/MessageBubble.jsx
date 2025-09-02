import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckIcon, 
  CheckCircleIcon,
  ExclamationTriangleIcon,
  UserCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { formatDistanceToNow, format } from 'date-fns';
import clsx from 'clsx';

import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';

const MessageBubble = ({ 
  message, 
  isOwn = false, 
  showAvatar = true, 
  showTimestamp = true,
  className 
}) => {
  const { user } = useAuthStore();
  const { addReaction } = useChatStore();
  const [showReactions, setShowReactions] = useState(false);

  const formatTime = (timestamp) => {
    const messageDate = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.abs(now - messageDate) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return format(messageDate, 'HH:mm');
    } else if (diffInHours < 24 * 7) {
      return format(messageDate, 'EEE HH:mm');
    } else {
      return format(messageDate, 'MMM d, HH:mm');
    }
  };

  const handleReaction = async (emoji) => {
    try {
      await addReaction(message.chatId, message._id, emoji);
      setShowReactions(false);
    } catch (error) {
      console.error('Failed to add reaction:', error);
    }
  };

  const getMessageVariant = () => {
    if (message.type === 'system') return 'system';
    if (message.type === 'crisis_alert') return 'crisis';
    if (message.sentiment?.isCrisis) return 'crisis';
    return isOwn ? 'sent' : 'received';
  };

  const variant = getMessageVariant();

  const bubbleVariants = {
    sent: 'bg-primary-600 text-white ml-12 rounded-br-md',
    received: 'bg-gray-200 text-gray-900 mr-12 rounded-bl-md',
    system: 'bg-gray-100 text-gray-600 mx-8 text-center italic',
    crisis: 'bg-red-100 border border-red-200 text-red-800 mx-4 border-l-4 border-l-red-500',
  };

  const containerVariants = {
    sent: 'flex justify-end',
    received: 'flex justify-start',
    system: 'flex justify-center',
    crisis: 'flex justify-center',
  };

  if (variant === 'system') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className={clsx(containerVariants[variant], className)}
      >
        <div className={clsx(
          'px-4 py-2 rounded-lg text-sm max-w-md',
          bubbleVariants[variant]
        )}>
          {message.content}
        </div>
      </motion.div>
    );
  }

  if (variant === 'crisis') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={clsx(containerVariants[variant], className)}
      >
        <div className={clsx(
          'px-4 py-3 rounded-lg max-w-2xl',
          bubbleVariants[variant]
        )}>
          <div className="flex items-start space-x-3">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-900 mb-1">Crisis Alert Detected</p>
              <p className="text-sm text-red-700">{message.content}</p>
              <p className="text-xs text-red-600 mt-2">
                Professional support has been notified. Help is available 24/7.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={clsx(containerVariants[variant], className)}
    >
      <div className="flex items-end space-x-2 max-w-xs sm:max-w-md lg:max-w-lg">
        {/* Avatar (for received messages) */}
        {!isOwn && showAvatar && (
          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
            {message.sender?.avatar ? (
              <img
                src={message.sender.avatar}
                alt={message.sender.username}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <UserCircleIcon className="w-5 h-5 text-gray-500" />
            )}
          </div>
        )}

        {/* Spacer for non-avatar messages */}
        {!isOwn && !showAvatar && <div className="w-8" />}

        {/* Message Content */}
        <div className="flex flex-col space-y-1">
          {/* Sender name for received messages */}
          {!isOwn && showAvatar && (
            <span className="text-xs text-gray-500 ml-3">
              {message.sender?.username || 'Anonymous'}
            </span>
          )}

          {/* Message Bubble */}
          <div
            className={clsx(
              'px-4 py-2 rounded-2xl break-words relative group cursor-pointer',
              bubbleVariants[variant]
            )}
            onMouseEnter={() => setShowReactions(true)}
            onMouseLeave={() => setShowReactions(false)}
          >
            <p className="text-sm leading-relaxed">{message.content}</p>

            {/* Message Status Icons (for sent messages) */}
            {isOwn && (
              <div className="flex items-center justify-end space-x-1 mt-1">
                {message.delivery?.delivered && (
                  <CheckIcon className="w-3 h-3 text-primary-200" />
                )}
                {message.delivery?.read && (
                  <CheckCircleIcon className="w-3 h-3 text-primary-200" />
                )}
                {!message.delivery?.delivered && (
                  <ClockIcon className="w-3 h-3 text-primary-200" />
                )}
              </div>
            )}

            {/* Reactions */}
            {message.reactions && message.reactions.length > 0 && (
              <div className="flex items-center space-x-1 mt-2 -mb-1">
                {message.reactions.map((reaction, index) => (
                  <span
                    key={index}
                    className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full"
                  >
                    {reaction.emoji} {reaction.count > 1 && reaction.count}
                  </span>
                ))}
              </div>
            )}

            {/* Quick Reactions (on hover) */}
            {showReactions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-white shadow-lg rounded-lg px-2 py-1 flex space-x-1 z-10"
              >
                {['👍', '❤️', '😊', '😢', '🤝'].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(emoji)}
                    className="hover:bg-gray-100 p-1 rounded text-sm transition-colors duration-200"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </div>

          {/* Timestamp */}
          {showTimestamp && (
            <div className={clsx(
              'text-xs text-gray-500',
              isOwn ? 'text-right mr-1' : 'text-left ml-3'
            )}>
              {formatTime(message.timestamp)}
              {message.edited?.isEdited && (
                <span className="ml-1 italic">(edited)</span>
              )}
            </div>
          )}

          {/* Crisis Indicators */}
          {message.sentiment?.isCrisis && variant !== 'crisis' && (
            <div className={clsx(
              'text-xs text-red-600 flex items-center',
              isOwn ? 'justify-end mr-1' : 'justify-start ml-3'
            )}>
              <ExclamationTriangleIcon className="w-3 h-3 mr-1" />
              <span>Crisis detected</span>
            </div>
          )}

          {/* Sentiment indicators for development/admin */}
          {process.env.NODE_ENV === 'development' && message.sentiment && (
            <div className={clsx(
              'text-xs text-gray-400',
              isOwn ? 'text-right mr-1' : 'text-left ml-3'
            )}>
              Sentiment: {message.sentiment.label} ({message.sentiment.score?.toFixed(2)})
              {message.sentiment.crisisScore > 0 && (
                <> | Crisis: {message.sentiment.crisisScore?.toFixed(2)}</>
              )}
            </div>
          )}
        </div>

        {/* Avatar spacer for sent messages */}
        {isOwn && <div className="w-8" />}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
