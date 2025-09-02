import { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// Hooks and Services
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useNotificationStore } from '@/store/notificationStore';
import { initializeSocket, disconnectSocket } from '@/services/socketService';
import { setupAxiosInterceptors } from '@/services/apiService';

// Components
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import OfflineIndicator from '@/components/common/OfflineIndicator';
import CrisisModal from '@/components/crisis/CrisisModal';
import NotificationCenter from '@/components/notifications/NotificationCenter';
import PWAInstallPrompt from '@/components/pwa/PWAInstallPrompt';

// Lazy loaded pages
const HomePage = lazy(() => import('@/pages/HomePage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const ChatPage = lazy(() => import('@/pages/chat/ChatPage'));
const MoodPage = lazy(() => import('@/pages/mood/MoodPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const CrisisPage = lazy(() => import('@/pages/crisis/CrisisPage'));
const ResourcesPage = lazy(() => import('@/pages/resources/ResourcesPage'));
const AboutPage = lazy(() => import('@/pages/about/AboutPage'));
const ContactPage = lazy(() => import('@/pages/contact/ContactPage'));
const PrivacyPage = lazy(() => import('@/pages/legal/PrivacyPage'));
const TermsPage = lazy(() => import('@/pages/legal/TermsPage'));
const NotFoundPage = lazy(() => import('@/pages/errors/NotFoundPage'));

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Page transition animations
const pageVariants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: 0.2,
      ease: 'easeIn',
    },
  },
};

// Loading component for suspense
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
    <div className="text-center">
      <LoadingSpinner size="lg" />
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

// Main App Component
function App() {
  const location = useLocation();
  const { 
    isAuthenticated, 
    isLoading, 
    initialize, 
    user,
    checkAuthStatus 
  } = useAuthStore();
  
  const { theme, initialize: initializeTheme } = useThemeStore();
  const { initialize: initializeNotifications } = useNotificationStore();
  
  const [isAppReady, setIsAppReady] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Initialize app
  useEffect(() => {
    const initApp = async () => {
      try {
        // Initialize stores
        initializeTheme();
        await initialize();
        initializeNotifications();

        // Setup API interceptors
        setupAxiosInterceptors();

        // Check if we have a valid session
        if (localStorage.getItem('token')) {
          await checkAuthStatus();
        }

        setIsAppReady(true);
      } catch (error) {
        console.error('App initialization failed:', error);
        toast.error('Failed to initialize app');
        setIsAppReady(true); // Still show the app
      }
    };

    initApp();
  }, [initialize, initializeTheme, initializeNotifications, checkAuthStatus]);

  // Socket connection management
  useEffect(() => {
    if (isAuthenticated && user) {
      initializeSocket(user.id);
    } else {
      disconnectSocket();
    }

    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, user]);

  // Online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Crisis detection
  useEffect(() => {
    const handleCrisisDetected = () => {
      setShowCrisisModal(true);
    };

    window.addEventListener('crisis-detected', handleCrisisDetected);
    return () => {
      window.removeEventListener('crisis-detected', handleCrisisDetected);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Emergency crisis hotkey (Ctrl/Cmd + Shift + H)
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'H') {
        event.preventDefault();
        setShowCrisisModal(true);
      }

      // Quick mood entry (Ctrl/Cmd + M)
      if ((event.ctrlKey || event.metaKey) && event.key === 'm') {
        event.preventDefault();
        if (isAuthenticated) {
          window.location.href = '/mood';
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAuthenticated]);

  // Show loading screen while app initializes
  if (!isAppReady || isLoading) {
    return <PageLoader />;
  }

  // Determine layout based on route
  const isFullscreenRoute = ['/login', '/register', '/chat/', '/crisis'].some(
    route => location.pathname.startsWith(route)
  );

  const showNavigation = !isFullscreenRoute;

  return (
    <ErrorBoundary>
      <div className={`min-h-screen ${theme === 'dark' ? 'dark' : ''}`}>
        {/* Global SEO */}
        <Helmet>
          <title>MindBridge - Peer-to-Peer Mental Health Support</title>
          <meta 
            name="description" 
            content="Connect with understanding peers, track your mental wellness, and find support in a safe, anonymous community. Available 24/7." 
          />
          <meta name="theme-color" content="#667eea" />
        </Helmet>

        {/* Main App Layout */}
        <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
          
          {/* Navigation */}
          {showNavigation && <Navbar />}

          {/* Main Content */}
          <main className={`flex-1 ${showNavigation ? 'pt-16' : ''}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={location.pathname}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/resources" element={<ResourcesPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/privacy" element={<PrivacyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/crisis" element={<CrisisPage />} />

                    {/* Auth Routes (public only) */}
                    <Route path="/login" element={
                      <PublicRoute>
                        <LoginPage />
                      </PublicRoute>
                    } />
                    
                    <Route path="/register" element={
                      <PublicRoute>
                        <RegisterPage />
                      </PublicRoute>
                    } />

                    {/* Protected Routes */}
                    <Route path="/dashboard" element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    } />

                    <Route path="/chat/*" element={
                      <ProtectedRoute>
                        <ChatPage />
                      </ProtectedRoute>
                    } />

                    <Route path="/mood/*" element={
                      <ProtectedRoute>
                        <MoodPage />
                      </ProtectedRoute>
                    } />

                    <Route path="/profile/*" element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    } />

                    {/* 404 Route */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Footer */}
          {showNavigation && <Footer />}
        </div>

        {/* Global Components */}
        {!isOnline && <OfflineIndicator />}
        
        {isAuthenticated && (
          <>
            <NotificationCenter />
            <PWAInstallPrompt />
          </>
        )}

        {/* Crisis Support Modal */}
        <CrisisModal
          isOpen={showCrisisModal}
          onClose={() => setShowCrisisModal(false)}
        />

        {/* Global Accessibility Announcements */}
        <div 
          aria-live="polite" 
          aria-atomic="true" 
          className="sr-only"
          id="global-announcements"
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;
