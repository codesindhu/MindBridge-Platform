import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bars3Icon, 
  XMarkIcon,
  BellIcon,
  UserCircleIcon,
  ChatBubbleLeftRightIcon,
  HeartIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ExclamationTriangleIcon,
  ShieldExclamationIcon
} from '@heroicons/react/24/outline';
import { Menu, Transition } from '@headlessui/react';
import clsx from 'clsx';

import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, isLoading } = useAuthStore();
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    hasActiveCrisis 
  } = useNotificationStore();
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Navigation links for authenticated users
  const navigationLinks = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: ChartBarIcon,
      description: 'Your mental health overview',
    },
    {
      name: 'Chat',
      href: '/chat',
      icon: ChatBubbleLeftRightIcon,
      description: 'Connect with peer supporters',
    },
    {
      name: 'Mood',
      href: '/mood',
      icon: HeartIcon,
      description: 'Track your emotional wellness',
    },
  ];

  // Public navigation links
  const publicLinks = [
    {
      name: 'About',
      href: '/about',
    },
    {
      name: 'Resources',
      href: '/resources',
    },
    {
      name: 'Contact',
      href: '/contact',
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const isActivePath = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <nav className={clsx(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      isScrolled 
        ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200/50' 
        : 'bg-white/80 backdrop-blur-sm'
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link 
              to={isAuthenticated ? '/dashboard' : '/'} 
              className="flex items-center space-x-2 group"
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center shadow-lg"
              >
                <HeartIcon className="w-6 h-6 text-white" />
              </motion.div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                MindBridge
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {/* Navigation Links */}
                {navigationLinks.map((link) => {
                  const isActive = isActivePath(link.href);
                  return (
                    <Link
                      key={link.name}
                      to={link.href}
                      className={clsx(
                        'flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                        isActive
                          ? 'bg-primary-100 text-primary-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      )}
                      title={link.description}
                    >
                      <link.icon className="w-4 h-4 mr-2" />
                      {link.name}
                    </Link>
                  );
                })}

                {/* Crisis Alert Button */}
                {hasActiveCrisis && (
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <Button
                      variant="crisis"
                      size="sm"
                      leftIcon={<ExclamationTriangleIcon className="w-4 h-4" />}
                      onClick={() => navigate('/crisis')}
                      className="animate-pulse"
                    >
                      Crisis Support
                    </Button>
                  </motion.div>
                )}

                {/* Notifications */}
                <Menu as="div" className="relative">
                  <Menu.Button className="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-lg transition-colors duration-200">
                    <BellIcon className="w-6 h-6" />
                    {unreadCount > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
                      >
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </motion.span>
                    )}
                  </Menu.Button>

                  <Transition
                    enter="transition ease-out duration-100"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-75"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none max-h-96 overflow-y-auto">
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">
                          Notifications
                        </h3>
                        
                        {notifications.length === 0 ? (
                          <p className="text-gray-500 text-center py-4">
                            No new notifications
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {notifications.slice(0, 5).map((notification) => (
                              <Menu.Item key={notification.id}>
                                {({ active }) => (
                                  <div
                                    className={clsx(
                                      'p-3 rounded-lg cursor-pointer transition-colors duration-200',
                                      active ? 'bg-gray-50' : '',
                                      !notification.read ? 'bg-blue-50 border border-blue-200' : ''
                                    )}
                                    onClick={() => markAsRead(notification.id)}
                                  >
                                    <p className="text-sm font-medium text-gray-900">
                                      {notification.title}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-1">
                                      {notification.message}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-2">
                                      {new Date(notification.timestamp).toLocaleTimeString()}
                                    </p>
                                  </div>
                                )}
                              </Menu.Item>
                            ))}
                          </div>
                        )}
                        
                        {notifications.length > 5 && (
                          <div className="mt-3 text-center">
                            <Link
                              to="/notifications"
                              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                            >
                              View all notifications
                            </Link>
                          </div>
                        )}
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>

                {/* User Menu */}
                <Menu as="div" className="relative">
                  <Menu.Button className="flex items-center text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-200 hover:bg-gray-100 p-2">
                    {user?.avatar ? (
                      <img
                        className="w-8 h-8 rounded-lg object-cover"
                        src={user.avatar}
                        alt={user.username}
                      />
                    ) : (
                      <UserCircleIcon className="w-8 h-8 text-gray-600" />
                    )}
                    <span className="ml-2 text-gray-700 font-medium">
                      {user?.username}
                    </span>
                  </Menu.Button>

                  <Transition
                    enter="transition ease-out duration-100"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-75"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                      <div className="py-1">
                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              to="/profile"
                              className={clsx(
                                'flex items-center px-4 py-2 text-sm',
                                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                              )}
                            >
                              <UserCircleIcon className="w-4 h-4 mr-3" />
                              Profile
                            </Link>
                          )}
                        </Menu.Item>
                        
                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              to="/settings"
                              className={clsx(
                                'flex items-center px-4 py-2 text-sm',
                                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                              )}
                            >
                              <Cog6ToothIcon className="w-4 h-4 mr-3" />
                              Settings
                            </Link>
                          )}
                        </Menu.Item>

                        <div className="border-t border-gray-100 my-1" />

                        <Menu.Item>
                          {({ active }) => (
                            <button
                              onClick={handleLogout}
                              className={clsx(
                                'flex items-center w-full px-4 py-2 text-sm text-left',
                                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                              )}
                            >
                              {isLoading ? (
                                <LoadingSpinner size="sm" className="mr-3" />
                              ) : (
                                <ArrowRightOnRectangleIcon className="w-4 h-4 mr-3" />
                              )}
                              Sign Out
                            </button>
                          )}
                        </Menu.Item>
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                {/* Public Links */}
                {publicLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={clsx(
                      'px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200',
                      isActivePath(link.href)
                        ? 'text-primary-700 bg-primary-50'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    )}
                  >
                    {link.name}
                  </Link>
                ))}

                {/* Auth Buttons */}
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/login')}
                  >
                    Sign In
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => navigate('/register')}
                  >
                    Get Started
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              type="button"
              className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Open main menu"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="w-6 h-6" />
              ) : (
                <Bars3Icon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-white border-t border-gray-200 shadow-lg"
          >
            <div className="px-4 py-4 space-y-2">
              {isAuthenticated ? (
                <>
                  {/* User Info */}
                  <div className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
                    {user?.avatar ? (
                      <img
                        className="w-10 h-10 rounded-lg object-cover"
                        src={user.avatar}
                        alt={user.username}
                      />
                    ) : (
                      <UserCircleIcon className="w-10 h-10 text-gray-600" />
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{user?.username}</p>
                      <p className="text-sm text-gray-600">{user?.email}</p>
                    </div>
                  </div>

                  {/* Crisis Alert */}
                  {hasActiveCrisis && (
                    <motion.div
                      animate={{ scale: [1, 1.02, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    >
                      <Button
                        variant="crisis"
                        fullWidth
                        leftIcon={<ShieldExclamationIcon className="w-5 h-5" />}
                        onClick={() => {
                          navigate('/crisis');
                          closeMobileMenu();
                        }}
                        className="animate-pulse"
                      >
                        Get Crisis Support Now
                      </Button>
                    </motion.div>
                  )}

                  {/* Navigation Links */}
                  {navigationLinks.map((link) => (
                    <Link
                      key={link.name}
                      to={link.href}
                      onClick={closeMobileMenu}
                      className={clsx(
                        'flex items-center px-3 py-3 rounded-lg text-base font-medium transition-colors duration-200',
                        isActivePath(link.href)
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      )}
                    >
                      <link.icon className="w-5 h-5 mr-3" />
                      {link.name}
                    </Link>
                  ))}

                  <div className="border-t border-gray-200 my-2" />

                  {/* Profile Links */}
                  <Link
                    to="/profile"
                    onClick={closeMobileMenu}
                    className="flex items-center px-3 py-3 rounded-lg text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
                  >
                    <UserCircleIcon className="w-5 h-5 mr-3" />
                    Profile
                  </Link>

                  <Link
                    to="/settings"
                    onClick={closeMobileMenu}
                    className="flex items-center px-3 py-3 rounded-lg text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
                  >
                    <Cog6ToothIcon className="w-5 h-5 mr-3" />
                    Settings
                  </Link>

                  <button
                    onClick={() => {
                      handleLogout();
                      closeMobileMenu();
                    }}
                    className="flex items-center w-full px-3 py-3 rounded-lg text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
                  >
                    <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  {/* Public Links */}
                  {publicLinks.map((link) => (
                    <Link
                      key={link.name}
                      to={link.href}
                      onClick={closeMobileMenu}
                      className={clsx(
                        'block px-3 py-3 rounded-lg text-base font-medium transition-colors duration-200',
                        isActivePath(link.href)
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      )}
                    >
                      {link.name}
                    </Link>
                  ))}

                  <div className="border-t border-gray-200 my-2" />

                  {/* Auth Buttons */}
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      fullWidth
                      onClick={() => {
                        navigate('/login');
                        closeMobileMenu();
                      }}
                    >
                      Sign In
                    </Button>
                    <Button
                      fullWidth
                      onClick={() => {
                        navigate('/register');
                        closeMobileMenu();
                      }}
                    >
                      Get Started
                    </Button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
