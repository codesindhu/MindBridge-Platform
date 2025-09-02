import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HomeIcon,
  ChatBubbleLeftRightIcon,
  HeartIcon,
  ChartBarIcon,
  UserIcon,
  Cog6ToothIcon,
  QuestionMarkCircleIcon,
  ExclamationTriangleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  BookOpenIcon,
  UsersIcon,
  BellIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';

import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import Button from '@/components/common/Button';

const Sidebar = ({ isCollapsed = false, onToggle, className }) => {
  const location = useLocation();
  const { user } = useAuthStore();
  const { hasActiveCrisis, unreadCount } = useNotificationStore();

  // Main navigation items
  const mainNavigation = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: HomeIcon,
      description: 'Overview of your mental health journey',
    },
    {
      name: 'Chat',
      href: '/chat',
      icon: ChatBubbleLeftRightIcon,
      description: 'Connect with peer supporters',
      badge: null, // Could show active chats count
    },
    {
      name: 'Mood Tracking',
      href: '/mood',
      icon: HeartIcon,
      description: 'Log and track your emotional wellness',
    },
    {
      name: 'Analytics',
      href: '/analytics',
      icon: ChartBarIcon,
      description: 'View your progress and insights',
    },
    {
      name: 'Community',
      href: '/community',
      icon: UsersIcon,
      description: 'Connect with the MindBridge community',
    },
  ];

  // Secondary navigation items
  const secondaryNavigation = [
    {
      name: 'Profile',
      href: '/profile',
      icon: UserIcon,
      description: 'Manage your profile and preferences',
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: Cog6ToothIcon,
      description: 'App settings and preferences',
    },
    {
      name: 'Resources',
      href: '/resources',
      icon: BookOpenIcon,
      description: 'Mental health resources and guides',
    },
    {
      name: 'Help & Support',
      href: '/help',
      icon: QuestionMarkCircleIcon,
      description: 'Get help and support',
    },
  ];

  const isActivePath = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const NavLink = ({ item, isPrimary = true }) => {
    const isActive = isActivePath(item.href);
    
    return (
      <Link
        to={item.href}
        className={clsx(
          'group flex items-center rounded-xl transition-all duration-200 relative',
          isCollapsed ? 'p-3 justify-center' : 'p-3',
          isActive
            ? 'bg-primary-100 text-primary-700 shadow-sm'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
        )}
        title={isCollapsed ? item.name : item.description}
      >
        <item.icon 
          className={clsx(
            'flex-shrink-0 transition-all duration-200',
            isCollapsed ? 'w-6 h-6' : 'w-5 h-5 mr-3'
          )} 
        />
        
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-between flex-1"
            >
              <span className="font-medium">
                {item.name}
              </span>
              
              {/* Badge for notifications or counts */}
              {item.badge && (
                <span className="ml-2 px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
                  {item.badge}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active indicator */}
        {isActive && (
          <motion.div
            layoutId="sidebar-indicator"
            className="absolute left-0 top-0 bottom-0 w-1 bg-primary-600 rounded-r-full"
            initial={false}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        )}
      </Link>
    );
  };

  return (
    <motion.div
      animate={{ width: isCollapsed ? '5rem' : '16rem' }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className={clsx(
        'fixed left-0 top-16 bottom-0 bg-white border-r border-gray-200 shadow-sm z-40 flex flex-col',
        className
      )}
    >
      {/* Sidebar Header */}
      <div className={clsx(
        'p-4 border-b border-gray-200',
        isCollapsed && 'px-2'
      )}>
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center space-x-3"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                <HeartIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">MindBridge</p>
                <p className="text-xs text-gray-600">Mental Health Support</p>
              </div>
            </motion.div>
          )}
          
          <button
            onClick={onToggle}
            className={clsx(
              'p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200',
              isCollapsed && 'mx-auto'
            )}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRightIcon className="w-5 h-5" />
            ) : (
              <ChevronLeftIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* User Info */}
      {!isCollapsed && user && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 bg-gradient-to-r from-primary-50 to-secondary-50 border-b border-gray-200"
        >
          <div className="flex items-center space-x-3">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.username}
                className="w-10 h-10 rounded-lg object-cover"
              />
            ) : (
              <div className="w-10 h-10 bg-primary-200 rounded-lg flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-primary-600" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">
                {user.username}
              </p>
              <div className="flex items-center space-x-2">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="ml-1 text-sm text-gray-600">Online</span>
                </div>
                {user.trustScore && (
                  <div className="flex items-center">
                    <ShieldCheckIcon className="w-3 h-3 text-primary-500" />
                    <span className="ml-1 text-sm text-primary-600 font-medium">
                      {user.trustScore}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Crisis Alert */}
      {hasActiveCrisis && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={clsx('p-4 border-b border-red-200', isCollapsed && 'px-2')}
        >
          {isCollapsed ? (
            <div className="flex justify-center">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center"
              >
                <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
              </motion.div>
            </div>
          ) : (
            <Button
              variant="crisis"
              size="sm"
              fullWidth
              leftIcon={<ExclamationTriangleIcon className="w-4 h-4" />}
              className="animate-pulse"
            >
              Crisis Support Available
            </Button>
          )}
        </motion.div>
      )}

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4">
        {/* Main Navigation */}
        <nav className={clsx('space-y-1', isCollapsed ? 'px-2' : 'px-4')}>
          {mainNavigation.map((item) => (
            <NavLink key={item.name} item={item} isPrimary={true} />
          ))}
        </nav>

        {/* Separator */}
        <div className={clsx('my-4', isCollapsed ? 'mx-2' : 'mx-4')}>
          <div className="border-t border-gray-200"></div>
        </div>

        {/* Secondary Navigation */}
        <nav className={clsx('space-y-1', isCollapsed ? 'px-2' : 'px-4')}>
          {secondaryNavigation.map((item) => (
            <NavLink key={item.name} item={item} isPrimary={false} />
          ))}
        </nav>
      </div>

      {/* Notifications Indicator */}
      {unreadCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={clsx(
            'p-4 border-t border-gray-200 bg-blue-50',
            isCollapsed && 'px-2'
          )}
        >
          {isCollapsed ? (
            <div className="flex justify-center">
              <div className="relative">
                <BellIcon className="w-6 h-6 text-blue-600" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              </div>
            </div>
          ) : (
            <Link
              to="/notifications"
              className="flex items-center justify-between p-2 rounded-lg text-blue-700 hover:bg-blue-100 transition-colors duration-200"
            >
              <div className="flex items-center">
                <BellIcon className="w-5 h-5 mr-3" />
                <span className="font-medium">Notifications</span>
              </div>
              <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            </Link>
          )}
        </motion.div>
      )}

      {/* Footer */}
      {!isCollapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="p-4 border-t border-gray-200"
        >
          <div className="text-center">
            <p className="text-xs text-gray-500">
              MindBridge v1.0.0
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Mental Health Support Platform
            </p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Sidebar;
