import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ExclamationTriangleIcon, 
  ShieldExclamationIcon,
  ArrowLeftIcon 
} from '@heroicons/react/24/outline';

import { useAuthStore } from '@/store/authStore';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';

const ProtectedRoute = ({ 
  children, 
  requiredRole = null,
  requiredPermissions = [],
  fallbackPath = '/login',
  loadingComponent = null,
  allowedRoles = [],
}) => {
  const location = useLocation();
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    checkAuthStatus,
    hasRole,
    hasPermission 
  } = useAuthStore();

  // Check authentication status on mount
  useEffect(() => {
    if (!isAuthenticated && localStorage.getItem('token')) {
      checkAuthStatus();
    }
  }, [isAuthenticated, checkAuthStatus]);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      loadingComponent || (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <LoadingSpinner size="xl" />
            <p className="mt-4 text-gray-600 font-medium">
              Verifying your access...
            </p>
          </motion.div>
        </div>
      )
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <Navigate 
        to={fallbackPath} 
        state={{ from: location }} 
        replace 
      />
    );
  }

  // Check if user account is suspended or banned
  if (user?.flags?.isSuspended || user?.flags?.isBanned) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-red-50"
      >
        <div className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldExclamationIcon className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Account {user?.flags?.isBanned ? 'Banned' : 'Suspended'}
          </h1>
          <p className="text-gray-600 mb-4">
            {user?.flags?.isBanned 
              ? `Your account has been permanently banned. Reason: ${user?.flags?.banReason || 'Violation of community guidelines'}`
              : `Your account is temporarily suspended. Reason: ${user?.flags?.suspensionReason || 'Under review'}`
            }
          </p>
          {user?.flags?.suspensionExpires && (
            <p className="text-sm text-gray-500 mb-6">
              Suspension expires: {new Date(user.flags.suspensionExpires).toLocaleDateString()}
            </p>
          )}
          <div className="space-y-3">
            <Button
              variant="primary"
              onClick={() => window.location.href = 'mailto:support@mindbridge.app'}
            >
              Contact Support
            </Button>
            <Button
              variant="ghost"
              onClick={() => window.location.href = '/'}
              leftIcon={<ArrowLeftIcon className="w-4 h-4" />}
            >
              Go to Home
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  // Check role-based access
  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 via-white to-yellow-50"
      >
        <div className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ExclamationTriangleIcon className="w-8 h-8 text-yellow-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Access Denied
          </h1>
          <p className="text-gray-600 mb-4">
            You don't have the required permissions to access this page.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Required role: <span className="font-medium text-gray-700">{requiredRole}</span><br />
            Your role: <span className="font-medium text-gray-700">{user?.role || 'user'}</span>
          </p>
          <div className="space-y-3">
            <Button
              variant="primary"
              onClick={() => window.history.back()}
              leftIcon={<ArrowLeftIcon className="w-4 h-4" />}
            >
              Go Back
            </Button>
            <Button
              variant="ghost"
              onClick={() => window.location.href = '/dashboard'}
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  // Check multiple allowed roles
  if (allowedRoles.length > 0 && !allowedRoles.some(role => hasRole(role))) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 via-white to-yellow-50"
      >
        <div className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ExclamationTriangleIcon className="w-8 h-8 text-yellow-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Access Restricted
          </h1>
          <p className="text-gray-600 mb-4">
            This page is restricted to certain user roles.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Allowed roles: <span className="font-medium text-gray-700">{allowedRoles.join(', ')}</span><br />
            Your role: <span className="font-medium text-gray-700">{user?.role || 'user'}</span>
          </p>
          <Button
            variant="primary"
            onClick={() => window.history.back()}
            leftIcon={<ArrowLeftIcon className="w-4 h-4" />}
          >
            Go Back
          </Button>
        </div>
      </motion.div>
    );
  }

  // Check permission-based access
  if (requiredPermissions.length > 0) {
    const hasAllPermissions = requiredPermissions.every(permission => hasPermission(permission));
    
    if (!hasAllPermissions) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-red-50"
        >
          <div className="max-w-md w-full p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldExclamationIcon className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Insufficient Permissions
            </h1>
            <p className="text-gray-600 mb-4">
              You don't have the required permissions to access this feature.
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Contact an administrator if you believe this is an error.
            </p>
            <Button
              variant="primary"
              onClick={() => window.history.back()}
              leftIcon={<ArrowLeftIcon className="w-4 h-4" />}
            >
              Go Back
            </Button>
          </div>
        </motion.div>
      );
    }
  }

  // All checks passed, render the protected content
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

// Higher-order component for role-based protection
export const withRoleProtection = (Component, requiredRole) => {
  return function ProtectedComponent(props) {
    return (
      <ProtectedRoute requiredRole={requiredRole}>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
};

// Higher-order component for permission-based protection  
export const withPermissionProtection = (Component, requiredPermissions) => {
  return function ProtectedComponent(props) {
    return (
      <ProtectedRoute requiredPermissions={requiredPermissions}>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
};

export default ProtectedRoute;
