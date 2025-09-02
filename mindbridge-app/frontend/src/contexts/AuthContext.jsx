import { createContext, useContext, useReducer, useEffect } from 'react';
import { authService } from '@/services/authService';
import { tokenService } from '@/services/tokenService';

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
  permissions: [],
};

// Action types
const AUTH_ACTIONS = {
  AUTH_START: 'AUTH_START',
  AUTH_SUCCESS: 'AUTH_SUCCESS',
  AUTH_FAILURE: 'AUTH_FAILURE',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_LOADING: 'SET_LOADING',
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.AUTH_START:
      return {
        ...state,
        isLoading: true,
        error: null,
      };

    case AUTH_ACTIONS.AUTH_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        permissions: action.payload.permissions || [],
      };

    case AUTH_ACTIONS.AUTH_FAILURE:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
        permissions: [],
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...initialState,
        isLoading: false,
      };

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// AuthProvider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize auth state
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      dispatch({ type: AUTH_ACTIONS.AUTH_START });
      
      const token = tokenService.getAccessToken();
      if (!token) {
        dispatch({ type: AUTH_ACTIONS.AUTH_FAILURE, payload: null });
        return;
      }

      // Check if token is valid
      if (tokenService.isTokenExpired(token)) {
        const refreshed = await refreshAuthToken();
        if (!refreshed) {
          dispatch({ type: AUTH_ACTIONS.AUTH_FAILURE, payload: null });
          return;
        }
      }

      // Get current user
      const userData = await authService.getCurrentUser();
      dispatch({
        type: AUTH_ACTIONS.AUTH_SUCCESS,
        payload: {
          user: userData.user,
          permissions: userData.permissions,
        },
      });
    } catch (error) {
      console.error('Auth initialization failed:', error);
      dispatch({
        type: AUTH_ACTIONS.AUTH_FAILURE,
        payload: error.message,
      });
    }
  };

  const login = async (credentials) => {
    try {
      dispatch({ type: AUTH_ACTIONS.AUTH_START });
      
      const response = await authService.login(credentials);
      
      if (response.success) {
        // Store tokens
        tokenService.setTokens({
          accessToken: response.data.token,
          refreshToken: response.data.refreshToken,
        });

        dispatch({
          type: AUTH_ACTIONS.AUTH_SUCCESS,
          payload: {
            user: response.data.user,
            permissions: response.data.permissions,
          },
        });

        return { success: true, user: response.data.user };
      } else {
        dispatch({
          type: AUTH_ACTIONS.AUTH_FAILURE,
          payload: response.error?.message || 'Login failed',
        });
        return { success: false, error: response.error };
      }
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.AUTH_FAILURE,
        payload: error.message || 'Network error',
      });
      return { success: false, error: { message: error.message } };
    }
  };

  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.AUTH_START });
      
      const response = await authService.register(userData);
      
      if (response.success) {
        // Store tokens
        tokenService.setTokens({
          accessToken: response.data.token,
          refreshToken: response.data.refreshToken,
        });

        dispatch({
          type: AUTH_ACTIONS.AUTH_SUCCESS,
          payload: {
            user: response.data.user,
            permissions: response.data.permissions,
          },
        });

        return { success: true, user: response.data.user };
      } else {
        dispatch({
          type: AUTH_ACTIONS.AUTH_FAILURE,
          payload: response.error?.message || 'Registration failed',
        });
        return { success: false, error: response.error };
      }
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.AUTH_FAILURE,
        payload: error.message || 'Network error',
      });
      return { success: false, error: { message: error.message } };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      tokenService.clearTokens();
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    }
  };

  const refreshAuthToken = async () => {
    try {
      const refreshToken = tokenService.getRefreshToken();
      if (!refreshToken) return false;

      const response = await authService.refreshToken(refreshToken);
      
      if (response.success) {
        tokenService.setTokens({
          accessToken: response.data.token,
          refreshToken: response.data.refreshToken,
        });
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  };

  const updateUser = (userData) => {
    dispatch({
      type: AUTH_ACTIONS.UPDATE_USER,
      payload: userData,
    });
  };

  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  const checkAuthStatus = async () => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      
      const userData = await authService.getCurrentUser();
      dispatch({
        type: AUTH_ACTIONS.AUTH_SUCCESS,
        payload: {
          user: userData.user,
          permissions: userData.permissions,
        },
      });
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.AUTH_FAILURE,
        payload: error.message,
      });
    }
  };

  // Helper functions
  const hasRole = (role) => {
    if (!state.user) return false;
    if (Array.isArray(role)) {
      return role.includes(state.user.role);
    }
    return state.user.role === role;
  };

  const hasPermission = (permission) => {
    if (!state.permissions) return false;
    if (Array.isArray(permission)) {
      return permission.some(p => state.permissions.includes(p));
    }
    return state.permissions.includes(permission);
  };

  const isAdmin = () => hasRole(['admin', 'super_admin']);
  const isModerator = () => hasRole(['moderator', 'admin', 'super_admin']);

  const value = {
    // State
    ...state,
    
    // Actions
    login,
    register,
    logout,
    updateUser,
    clearError,
    checkAuthStatus,
    refreshAuthToken,
    
    // Helpers
    hasRole,
    hasPermission,
    isAdmin,
    isModerator,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
