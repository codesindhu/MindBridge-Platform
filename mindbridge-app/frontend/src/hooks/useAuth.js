import { useContext, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';
import { useSocket } from './useSocket';
import { tokenService } from '@/services/tokenService';
import toast from 'react-hot-toast';

/**
 * Enhanced authentication hook with additional utilities
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const { disconnectSocket } = useSocket();

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    permissions,
    login: contextLogin,
    register: contextRegister,
    logout: contextLogout,
    updateUser: contextUpdateUser,
    clearError,
    checkAuthStatus,
    hasRole,
    hasPermission,
    isAdmin,
    isModerator,
  } = context;

  // Enhanced login with navigation and error handling
  const login = useCallback(async (credentials, options = {}) => {
    const { 
      redirectTo, 
      showSuccessToast = true, 
      rememberMe = false 
    } = options;

    try {
      const result = await contextLogin({ ...credentials, rememberMe });
      
      if (result.success) {
        if (showSuccessToast) {
          toast.success(`Welcome back, ${result.user.username}! 👋`);
        }

        // Navigate to intended destination or dashboard
        const destination = redirectTo || 
          location.state?.from?.pathname || 
          (result.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
        
        navigate(destination, { replace: true });
        
        return result;
      } else {
        // Handle specific error cases
        if (result.error?.code === 'ACCOUNT_NOT_VERIFIED') {
          toast.error('Please verify your email before signing in.');
          navigate('/verify-email', { 
            state: { email: credentials.email } 
          });
        } else if (result.error?.code === 'ACCOUNT_SUSPENDED') {
          toast.error('Your account has been suspended. Please contact support.');
        } else {
          toast.error(result.error?.message || 'Login failed');
        }
        
        return result;
      }
    } catch (error) {
      toast.error('Network error. Please check your connection.');
      return { success: false, error: { message: error.message } };
    }
  }, [contextLogin, navigate, location.state]);

  // Enhanced register with navigation
  const register = useCallback(async (userData, options = {}) => {
    const { 
      redirectTo, 
      showSuccessToast = true,
      requireVerification = true 
    } = options;

    try {
      const result = await contextRegister(userData);
      
      if (result.success) {
        if (showSuccessToast) {
          if (requireVerification) {
            toast.success('Account created! Please check your email to verify your account.');
            navigate('/verify-email', { 
              state: { email: userData.email } 
            });
          } else {
            toast.success(`Welcome to MindBridge, ${result.user.username}! 🎉`);
            const destination = redirectTo || '/dashboard';
            navigate(destination, { replace: true });
          }
        }
        
        return result;
      } else {
        toast.error(result.error?.message || 'Registration failed');
        return result;
      }
    } catch (error) {
      toast.error('Network error. Please check your connection.');
      return { success: false, error: { message: error.message } };
    }
  }, [contextRegister, navigate]);

  // Enhanced logout with cleanup
  const logout = useCallback(async (options = {}) => {
    const { 
      showToast = true, 
      redirectTo = '/',
      reason = 'user_logout'
    } = options;

    try {
      // Disconnect socket first
      disconnectSocket();
      
      // Clear any persisted data
      localStorage.removeItem('mindbridge-theme-preferences');
      sessionStorage.clear();
      
      await contextLogout();
      
      if (showToast && reason === 'user_logout') {
        toast.success('Signed out successfully. Take care! 👋');
      } else if (reason === 'session_expired') {
        toast.error('Your session has expired. Please sign in again.');
      }
      
      navigate(redirectTo, { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      // Still navigate even if logout fails
      navigate(redirectTo, { replace: true });
    }
  }, [contextLogout, disconnectSocket, navigate]);

  // Update user profile
  const updateProfile = useCallback(async (updates) => {
    try {
      // This would call an API to update the user profile
      const response = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenService.getAccessToken()}`,
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        contextUpdateUser(updatedUser);
        toast.success('Profile updated successfully!');
        return { success: true, user: updatedUser };
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to update profile');
        return { success: false, error };
      }
    } catch (error) {
      toast.error('Network error occurred');
      return { success: false, error: { message: error.message } };
    }
  }, [contextUpdateUser]);

  // Change password
  const changePassword = useCallback(async (currentPassword, newPassword) => {
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenService.getAccessToken()}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      if (response.ok) {
        toast.success('Password changed successfully!');
        return { success: true };
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to change password');
        return { success: false, error };
      }
    } catch (error) {
      toast.error('Network error occurred');
      return { success: false, error: { message: error.message } };
    }
  }, []);

  // Check if user can access a route
  const canAccess = useCallback((requiredRole, requiredPermissions = []) => {
    if (!isAuthenticated) return false;
    
    // Check role
    if (requiredRole && !hasRole(requiredRole)) {
      return false;
    }
    
    // Check permissions
    if (requiredPermissions.length > 0) {
      return requiredPermissions.every(permission => hasPermission(permission));
    }
    
    return true;
  }, [isAuthenticated, hasRole, hasPermission]);

  // Get user's initials for avatar
  const getUserInitials = useCallback(() => {
    if (!user?.username) return '??';
    
    const names = user.username.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return user.username.substring(0, 2).toUpperCase();
  }, [user]);

  // Get user's display name
  const getDisplayName = useCallback(() => {
    return user?.displayName || user?.username || 'Anonymous User';
  }, [user]);

  // Check if user account needs attention
  const getAccountStatus = useCallback(() => {
    if (!user) return null;

    if (user.flags?.isSuspended) {
      return {
        status: 'suspended',
        message: 'Your account is temporarily suspended.',
        action: 'Contact support for assistance.',
      };
    }

    if (user.flags?.isBanned) {
      return {
        status: 'banned',
        message: 'Your account has been permanently banned.',
        action: 'Appeal this decision by contacting support.',
      };
    }

    if (!user.emailVerified) {
      return {
        status: 'unverified',
        message: 'Please verify your email address.',
        action: 'Check your email for the verification link.',
      };
    }

    if (user.securityFlags?.passwordExpired) {
      return {
        status: 'password_expired',
        message: 'Your password has expired.',
        action: 'Please update your password.',
      };
    }

    return null;
  }, [user]);

  // Refresh user data
  const refreshUser = useCallback(async () => {
    try {
      await checkAuthStatus();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }, [checkAuthStatus]);

  // Auto-refresh token before expiration
  useEffect(() => {
    if (!isAuthenticated) return;

    const token = tokenService.getAccessToken();
    if (!token) return;

    // Check token expiration and refresh if needed
    const checkTokenExpiration = () => {
      if (tokenService.isTokenExpired(token)) {
        // Try to refresh or logout
        refreshUser().catch(() => {
          logout({ 
            reason: 'session_expired', 
            showToast: true 
          });
        });
      }
    };

    // Check every 5 minutes
    const interval = setInterval(checkTokenExpiration, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [isAuthenticated, refreshUser, logout]);

  return {
    // State
    user,
    isAuthenticated,
    isLoading,
    error,
    permissions,
    
    // Actions
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshUser,
    clearError,
    
    // Role & Permission Helpers
    hasRole,
    hasPermission,
    isAdmin,
    isModerator,
    canAccess,
    
    // User Helpers
    getUserInitials,
    getDisplayName,
    getAccountStatus,
    
    // Computed Properties
    isGuest: !isAuthenticated,
    isVerified: user?.emailVerified || false,
    trustScore: user?.trustScore || 0,
    memberSince: user?.createdAt ? new Date(user.createdAt) : null,
  };
};

// Additional utility hooks for specific auth scenarios
export const useRequireAuth = (redirectTo = '/login') => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate(redirectTo, {
        state: { from: location },
        replace: true,
      });
    }
  }, [isAuthenticated, isLoading, navigate, redirectTo, location]);

  return { isAuthenticated, isLoading };
};

export const useRequireRole = (requiredRole, fallbackPath = '/dashboard') => {
  const { hasRole, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !hasRole(requiredRole)) {
      navigate(fallbackPath, { replace: true });
      toast.error('You do not have permission to access this page.');
    }
  }, [hasRole, requiredRole, isLoading, navigate, fallbackPath]);

  return { hasRole: hasRole(requiredRole), isLoading };
};

export default useAuth;
