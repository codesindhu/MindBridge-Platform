import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { 
  ChatBubbleLeftRightIcon,
  PlusIcon,
  ArrowLeftIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '@/hooks/useAuth';
import { useSocket } from '@/hooks/useSocket';
import { useRequireAuth } from '@/hooks/useAuth';
import ChatList from '@/components/chat/ChatList';
import ChatInterface from '@/components/chat/ChatInterface';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';

const Chat = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isConnected, connectionError } = useSocket();
  const { isAuthenticated } = useRequireAuth('/login');

  const [selectedChatId, setSelectedChatId] = useState(roomId || null);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 1024);
  const [showChatList, setShowChatList] = useState(!roomId);

  // Handle responsive design
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobileView(mobile);
      
      // On desktop, always show chat list
      if (!mobile) {
        setShowChatList(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle URL changes
  useEffect(() => {
    if (roomId && roomId !== selectedChatId) {
      setSelectedChatId(roomId);
      
      // On mobile, hide chat list when viewing a chat
      if (isMobileView) {
        setShowChatList(false);
      }
    }
  }, [roomId, selectedChatId, isMobileView]);

  const handleChatSelect = (chatId) => {
    setSelectedChatId(chatId);
    navigate(`/chat/${chatId}`);
    
    // On mobile, hide chat list when selecting a chat
    if (isMobileView) {
      setShowChatList(false);
    }
  };

  const handleBackToChatList = () => {
    setShowChatList(true);
    setSelectedChatId(null);
    navigate('/chat');
  };

  const handleNewChat = () => {
    setShowNewChatModal(true);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {selectedChatId ? 'Chat - MindBridge' : 'Support Chats - MindBridge'}
        </title>
        <meta 
          name="description" 
          content="Connect with peer supporters in anonymous, safe chat rooms. Get mental health support from people who understand your experience." 
        />
      </Helmet>

      <div className="h-screen bg-gray-50 dark:bg-gray-900 flex overflow-hidden">
        
        {/* Connection Status */}
        {!isConnected && (
          <div className="absolute top-0 left-0 right-0 bg-yellow-500 text-white px-4 py-2 text-center text-sm font-medium z-50">
            {connectionError ? (
              <span>Connection error: {connectionError}</span>
            ) : (
              <span>Connecting to chat server...</span>
            )}
          </div>
        )}

        {/* Mobile Header */}
        {isMobileView && selectedChatId && (
          <div className="absolute top-0 left-0 right-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center z-40">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToChatList}
              leftIcon={<ArrowLeftIcon className="w-4 h-4" />}
              className="mr-3"
            >
              Back
            </Button>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              Support Chat
            </h1>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          
          {/* Chat List Sidebar */}
          <AnimatePresence>
            {(showChatList || !isMobileView) && (
              <motion.div
                initial={isMobileView ? { x: -320 } : { x: 0 }}
                animate={{ x: 0 }}
                exit={isMobileView ? { x: -320 } : { x: 0 }}
                transition={{ type: 'tween', duration: 0.3 }}
                className={`bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 ${
                  isMobileView 
                    ? 'absolute inset-y-0 left-0 w-80 z-30' 
                    : 'w-80 flex-shrink-0'
                }`}
              >
                <div className="h-full flex flex-col">
                  
                  {/* Chat List Header */}
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                          <ChatBubbleLeftRightIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Support Chats
                          </h1>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Connect safely & anonymously
                          </p>
                        </div>
                      </div>
                      
                      <Button
                        size="sm"
                        onClick={handleNewChat}
                        leftIcon={<PlusIcon className="w-4 h-4" />}
                        className="flex-shrink-0"
                      >
                        New
                      </Button>
                    </div>
                  </div>

                  {/* Chat List */}
                  <ChatList
                    selectedChatId={selectedChatId}
                    onChatSelect={handleChatSelect}
                    className="flex-1"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat Interface */}
          <div className={`flex-1 flex flex-col ${
            isMobileView && selectedChatId ? 'mt-16' : ''
          }`}>
            
            {selectedChatId ? (
              <ChatInterface 
                roomId={selectedChatId}
                className="flex-1"
              />
            ) : (
              <div className="flex-1 flex items-center justify-center bg-white dark:bg-gray-800">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center max-w-md mx-auto p-8"
                >
                  <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ChatBubbleLeftRightIcon className="w-12 h-12 text-primary-600 dark:text-primary-400" />
                  </div>
                  
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    Welcome to MindBridge Chat
                  </h2>
                  
                  <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                    Connect with understanding peers in a safe, anonymous environment. 
                    Select an existing conversation or start a new chat to begin receiving support.
                  </p>

                  <div className="space-y-4">
                    <Button
                      onClick={handleNewChat}
                      size="lg"
                      leftIcon={<PlusIcon className="w-5 h-5" />}
                      className="w-full sm:w-auto"
                    >
                      Start New Conversation
                    </Button>
                    
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      <p>💬 Anonymous & encrypted</p>
                      <p>🛡️ AI-powered crisis detection</p>
                      <p>👥 Professional oversight</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Overlay */}
        {isMobileView && showChatList && selectedChatId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleBackToChatList}
            className="absolute inset-0 bg-black bg-opacity-50 z-20"
          />
        )}

        {/* New Chat Modal */}
        <NewChatModal 
          isOpen={showNewChatModal}
          onClose={() => setShowNewChatModal(false)}
          onChatCreated={(chatId) => {
            handleChatSelect(chatId);
            setShowNewChatModal(false);
          }}
        />
      </div>
    </>
  );
};

// New Chat Modal Component
const NewChatModal = ({ isOpen, onClose, onChatCreated }) => {
  const [selectedTopic, setSelectedTopic] = useState('general');
  const [isCreating, setIsCreating] = useState(false);
  const [customTopic, setCustomTopic] = useState('');

  const topics = [
    { id: 'general', label: 'General Support', description: 'Open conversation about anything' },
    { id: 'anxiety', label: 'Anxiety', description: 'Anxiety, panic, and worry' },
    { id: 'depression', label: 'Depression', description: 'Depression, sadness, and low mood' },
    { id: 'stress', label: 'Stress Management', description: 'Work, life, and daily stress' },
    { id: 'relationships', label: 'Relationships', description: 'Family, friends, and romantic relationships' },
    { id: 'work', label: 'Work & Career', description: 'Job stress and career concerns' },
    { id: 'crisis', label: 'Crisis Support', description: 'Immediate crisis situation', priority: true },
    { id: 'custom', label: 'Other', description: 'Specify your own topic' },
  ];

  const handleCreateChat = async () => {
    setIsCreating(true);
    
    try {
      const topic = selectedTopic === 'custom' ? customTopic : selectedTopic;
      const priority = selectedTopic === 'crisis' ? 'critical' : 'normal';
      
      // This would make an API call to create a new chat room
      const response = await fetch('/api/chat/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          topic,
          priority,
          type: 'peer_to_peer',
        }),
      });

      if (response.ok) {
        const { roomId } = await response.json();
        onChatCreated(roomId);
      } else {
        throw new Error('Failed to create chat room');
      }
    } catch (error) {
      console.error('Error creating chat:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Start New Conversation"
      size="lg"
    >
      <div className="space-y-6">
        <p className="text-gray-600 dark:text-gray-300">
          Choose a topic that best describes what you'd like to talk about. 
          This helps us connect you with the most suitable peer supporter.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {topics.map((topic) => (
            <button
              key={topic.id}
              onClick={() => setSelectedTopic(topic.id)}
              className={`p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                selectedTopic === topic.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              } ${topic.priority ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className={`font-medium ${
                    topic.priority ? 'text-red-700 dark:text-red-300' : 
                    selectedTopic === topic.id ? 'text-primary-700 dark:text-primary-300' : 'text-gray-900 dark:text-white'
                  }`}>
                    {topic.label}
                    {topic.priority && (
                      <ExclamationTriangleIcon className="w-4 h-4 inline ml-1" />
                    )}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {topic.description}
                  </p>
                </div>
                
                {selectedTopic === topic.id && (
                  <div className="w-5 h-5 bg-primary-500 text-white rounded-full flex items-center justify-center flex-shrink-0 ml-3">
                    ✓
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {selectedTopic === 'custom' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              What would you like to talk about?
            </label>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Describe your topic..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
              maxLength={50}
            />
          </div>
        )}

        <div className="flex justify-end space-x-3">
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isCreating}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreateChat}
            loading={isCreating}
            disabled={isCreating || (selectedTopic === 'custom' && !customTopic.trim())}
          >
            {selectedTopic === 'crisis' ? 'Get Crisis Support' : 'Start Conversation'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default Chat;
