import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PaperAirplaneIcon,
  FaceSmileIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import EmojiPicker from 'emoji-picker-react';
import toast from 'react-hot-toast';

import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import { useSocketService } from '@/hooks/useSocketService';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Modal from '@/components/common/Modal';

const ChatInterface = ({ roomId, className }) => {
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { user } = useAuthStore();
  const {
    currentChat,
    messages,
    isLoading,
    sendMessage,
    markMessagesAsRead,
    typingUsers,
    crisisDetected
  } = useChatStore();

  const { emitTyping, emitStopTyping } = useSocketService();

  const [messageText, setMessageText] = useState('');
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [showCrisisWarning, setShowCrisisWarning] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mark messages as read when component mounts or messages change
  useEffect(() => {
    if (roomId && messages.length > 0) {
      markMessagesAsRead(roomId);
    }
  }, [roomId, messages, markMessagesAsRead]);

  // Show crisis warning if detected
  useEffect(() => {
    if (crisisDetected) {
      setShowCrisisWarning(true);
    }
  }, [crisisDetected]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!messageText.trim() || isLoading) return;

    const trimmedMessage = messageText.trim();
    
    try {
      await sendMessage(roomId, {
        content: trimmedMessage,
        type: 'text'
      });
      
      setMessageText('');
      handleStopTyping();
      inputRef.current?.focus();
      
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
    }
  };

  const handleInputChange = (e) => {
    setMessageText(e.target.value);
    handleStartTyping();
  };

  const handleStartTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
      emitTyping(roomId);
    }

    // Clear existing timeout
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    // Set new timeout to stop typing
    const newTimeout = setTimeout(() => {
      handleStopTyping();
    }, 3000);

    setTypingTimeout(newTimeout);
  };

  const handleStopTyping = () => {
    if (isTyping) {
      setIsTyping(false);
      emitStopTyping(roomId);
    }
    
    if (typingTimeout) {
      clearTimeout(typingTimeout);
      setTypingTimeout(null);
    }
  };

  const handleEmojiClick = (emojiObject) => {
    setMessageText(prev => prev + emojiObject.emoji);
    setIsEmojiPickerOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const getMessageGroups = () => {
    const groups = [];
    let currentGroup = [];
    let lastSenderId = null;
    let lastTimestamp = null;

    messages.forEach((message) => {
      const shouldStartNewGroup = 
        lastSenderId !== message.senderId ||
        (lastTimestamp && new Date(message.timestamp) - new Date(lastTimestamp) > 300000); // 5 minutes

      if (shouldStartNewGroup && currentGroup.length > 0) {
        groups.push(currentGroup);
        currentGroup = [];
      }

      currentGroup.push(message);
      lastSenderId = message.senderId;
      lastTimestamp = message.timestamp;
    });

    if (currentGroup.length > 0) {
      groups.push(currentGroup);
    }

    return groups;
  };

  if (!currentChat) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <div className="text-center">
          <InformationCircleIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">No chat selected</p>
          <p className="text-sm">Select a chat to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full bg-white ${className}`}>
      {/* Chat Header */}
      <div className="flex-shrink-0 px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {currentChat.topic} Support
            </h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                <span>{currentChat.activeParticipantsCount} active</span>
              </div>
              {currentChat.crisis?.hasActiveCrisis && (
                <div className="flex items-center text-red-600">
                  <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
                  <span className="font-medium">Crisis Support Active</span>
                </div>
              )}
            </div>
          </div>
          
          {currentChat.priority === 'critical' && (
            <div className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
              Priority
            </div>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        <AnimatePresence>
          {getMessageGroups().map((group, groupIndex) => (
            <motion.div
              key={`group-${groupIndex}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: groupIndex * 0.1 }}
              className="space-y-1"
            >
              {group.map((message, messageIndex) => (
                <MessageBubble
                  key={message._id || `${groupIndex}-${messageIndex}`}
                  message={message}
                  isOwn={message.senderId === user?.id}
                  showAvatar={messageIndex === 0}
                  showTimestamp={messageIndex === group.length - 1}
                />
              ))}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing Indicator */}
        {typingUsers.length > 0 && (
          <TypingIndicator users={typingUsers} />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200 bg-gray-50">
        <form onSubmit={handleSendMessage} className="flex items-end space-x-3">
          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              value={messageText}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              disabled={isLoading}
              className="pr-12"
              maxLength={2000}
            />
            
            {/* Character count */}
            {messageText.length > 1800 && (
              <div className="absolute -top-6 right-0 text-xs text-gray-500">
                {messageText.length}/2000
              </div>
            )}
            
            {/* Emoji button */}
            <button
              type="button"
              onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              disabled={isLoading}
            >
              <FaceSmileIcon className="w-5 h-5" />
            </button>

            {/* Emoji Picker */}
            <AnimatePresence>
              {isEmojiPickerOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute bottom-full right-0 mb-2 z-10"
                >
                  <EmojiPicker
                    onEmojiClick={handleEmojiClick}
                    disableSearchBar
                    disableSkinTonePicker
                    width={300}
                    height={400}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={!messageText.trim() || isLoading}
            className="px-4 py-2"
            loading={isLoading}
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </Button>
        </form>

        {/* Safety Notice */}
        <div className="mt-3 text-xs text-gray-500 text-center">
          <p>
            Remember to keep conversations supportive and respectful. 
            <button 
              className="text-primary-600 hover:text-primary-700 ml-1"
              onClick={() => window.open('/guidelines', '_blank')}
            >
              Community Guidelines
            </button>
          </p>
        </div>
      </div>

      {/* Crisis Warning Modal */}
      <Modal
        isOpen={showCrisisWarning}
        onClose={() => setShowCrisisWarning(false)}
        title="🚨 Crisis Support Available"
        size="md"
      >
        <div className="space-y-4">
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">
              We've detected that you or someone in this conversation may be experiencing a crisis. 
              Professional help is available.
            </p>
          </div>
          
          <div className="space-y-3">
            <div className="text-sm">
              <p className="font-medium text-gray-900 mb-2">Immediate Help:</p>
              <div className="space-y-1">
                <p>• <strong>Crisis Text Line:</strong> Text HOME to 741741</p>
                <p>• <strong>National Suicide Prevention Lifeline:</strong> 988</p>
                <p>• <strong>Emergency Services:</strong> 911</p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Button
                variant="danger"
                onClick={() => window.open('/crisis', '_blank')}
                className="flex-1"
              >
                Get Crisis Support
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowCrisisWarning(false)}
                className="flex-1"
              >
                Continue Chat
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ChatInterface;
