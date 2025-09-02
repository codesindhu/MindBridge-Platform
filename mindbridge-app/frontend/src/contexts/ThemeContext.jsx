import { createContext, useContext, useReducer, useEffect } from 'react';

// Theme constants
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

export const COLOR_SCHEMES = {
  DEFAULT: 'default',
  CALM: 'calm',
  FOCUS: 'focus',
  WARM: 'warm',
};

// Initial state
const initialState = {
  theme: THEMES.SYSTEM,
  colorScheme: COLOR_SCHEMES.DEFAULT,
  systemTheme: 'light',
  actualTheme: 'light', // The theme currently being applied
  fontSize: 'medium',
  reducedMotion: false,
  highContrast: false,
  isCustomizing: false,
};

// Action types
const THEME_ACTIONS = {
  SET_THEME: 'SET_THEME',
  SET_COLOR_SCHEME: 'SET_COLOR_SCHEME',
  SET_SYSTEM_THEME: 'SET_SYSTEM_THEME',
  SET_FONT_SIZE: 'SET_FONT_SIZE',
  SET_REDUCED_MOTION: 'SET_REDUCED_MOTION',
  SET_HIGH_CONTRAST: 'SET_HIGH_CONTRAST',
  SET_CUSTOMIZING: 'SET_CUSTOMIZING',
  RESET_PREFERENCES: 'RESET_PREFERENCES',
  LOAD_PREFERENCES: 'LOAD_PREFERENCES',
};

// Reducer
const themeReducer = (state, action) => {
  switch (action.type) {
    case THEME_ACTIONS.SET_THEME: {
      const actualTheme = action.payload === THEMES.SYSTEM 
        ? state.systemTheme 
        : action.payload;
      
      return {
        ...state,
        theme: action.payload,
        actualTheme,
      };
    }

    case THEME_ACTIONS.SET_COLOR_SCHEME:
      return {
        ...state,
        colorScheme: action.payload,
      };

    case THEME_ACTIONS.SET_SYSTEM_THEME: {
      const actualTheme = state.theme === THEMES.SYSTEM 
        ? action.payload 
        : state.actualTheme;
      
      return {
        ...state,
        systemTheme: action.payload,
        actualTheme,
      };
    }

    case THEME_ACTIONS.SET_FONT_SIZE:
      return {
        ...state,
        fontSize: action.payload,
      };

    case THEME_ACTIONS.SET_REDUCED_MOTION:
      return {
        ...state,
        reducedMotion: action.payload,
      };

    case THEME_ACTIONS.SET_HIGH_CONTRAST:
      return {
        ...state,
        highContrast: action.payload,
      };

    case THEME_ACTIONS.SET_CUSTOMIZING:
      return {
        ...state,
        isCustomizing: action.payload,
      };

    case THEME_ACTIONS.RESET_PREFERENCES:
      return {
        ...initialState,
        systemTheme: state.systemTheme,
        actualTheme: state.systemTheme,
      };

    case THEME_ACTIONS.LOAD_PREFERENCES:
      return {
        ...state,
        ...action.payload,
        actualTheme: action.payload.theme === THEMES.SYSTEM 
          ? state.systemTheme 
          : action.payload.theme,
      };

    default:
      return state;
  }
};

// Create context
const ThemeContext = createContext();

// ThemeProvider component
export const ThemeProvider = ({ children }) => {
  const [state, dispatch] = useReducer(themeReducer, initialState);

  // Initialize theme preferences
  useEffect(() => {
    initializeTheme();
    setupSystemThemeListener();
    setupMediaQueryListeners();
  }, []);

  // Apply theme changes to document
  useEffect(() => {
    applyThemeToDocument();
    persistPreferences();
  }, [state]);

  const initializeTheme = () => {
    try {
      // Load saved preferences
      const savedPreferences = localStorage.getItem('mindbridge-theme-preferences');
      if (savedPreferences) {
        const preferences = JSON.parse(savedPreferences);
        dispatch({ type: THEME_ACTIONS.LOAD_PREFERENCES, payload: preferences });
      }

      // Detect system theme
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches 
        ? THEMES.DARK 
        : THEMES.LIGHT;
      
      dispatch({ type: THEME_ACTIONS.SET_SYSTEM_THEME, payload: systemTheme });
    } catch (error) {
      console.error('Failed to initialize theme:', error);
    }
  };

  const setupSystemThemeListener = () => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleSystemThemeChange = (e) => {
      const systemTheme = e.matches ? THEMES.DARK : THEMES.LIGHT;
      dispatch({ type: THEME_ACTIONS.SET_SYSTEM_THEME, payload: systemTheme });
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  };

  const setupMediaQueryListeners = () => {
    // Listen for reduced motion preference
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e) => {
      dispatch({ type: THEME_ACTIONS.SET_REDUCED_MOTION, payload: e.matches });
    };
    motionQuery.addEventListener('change', handleMotionChange);
    
    // Listen for high contrast preference
    const contrastQuery = window.matchMedia('(prefers-contrast: high)');
    const handleContrastChange = (e) => {
      dispatch({ type: THEME_ACTIONS.SET_HIGH_CONTRAST, payload: e.matches });
    };
    contrastQuery.addEventListener('change', handleContrastChange);

    // Initial values
    dispatch({ type: THEME_ACTIONS.SET_REDUCED_MOTION, payload: motionQuery.matches });
    dispatch({ type: THEME_ACTIONS.SET_HIGH_CONTRAST, payload: contrastQuery.matches });

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      contrastQuery.removeEventListener('change', handleContrastChange);
    };
  };

  const applyThemeToDocument = () => {
    const { actualTheme, colorScheme, fontSize, reducedMotion, highContrast } = state;
    
    // Apply theme class
    document.documentElement.className = document.documentElement.className
      .replace(/theme-\w+/g, '')
      .replace(/color-scheme-\w+/g, '')
      .replace(/font-size-\w+/g, '');
    
    document.documentElement.classList.add(`theme-${actualTheme}`);
    document.documentElement.classList.add(`color-scheme-${colorScheme}`);
    document.documentElement.classList.add(`font-size-${fontSize}`);
    
    if (actualTheme === THEMES.DARK) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Apply accessibility preferences
    if (reducedMotion) {
      document.documentElement.classList.add('reduce-motion');
    } else {
      document.documentElement.classList.remove('reduce-motion');
    }

    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }

    // Update meta theme-color
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      const color = actualTheme === THEMES.DARK ? '#1f2937' : '#667eea';
      metaThemeColor.setAttribute('content', color);
    }
  };

  const persistPreferences = () => {
    try {
      const preferences = {
        theme: state.theme,
        colorScheme: state.colorScheme,
        fontSize: state.fontSize,
        reducedMotion: state.reducedMotion,
        highContrast: state.highContrast,
      };
      
      localStorage.setItem('mindbridge-theme-preferences', JSON.stringify(preferences));
    } catch (error) {
      console.error('Failed to persist theme preferences:', error);
    }
  };

  // Theme actions
  const setTheme = (theme) => {
    dispatch({ type: THEME_ACTIONS.SET_THEME, payload: theme });
  };

  const setColorScheme = (scheme) => {
    dispatch({ type: THEME_ACTIONS.SET_COLOR_SCHEME, payload: scheme });
  };

  const setFontSize = (size) => {
    dispatch({ type: THEME_ACTIONS.SET_FONT_SIZE, payload: size });
  };

  const setReducedMotion = (enabled) => {
    dispatch({ type: THEME_ACTIONS.SET_REDUCED_MOTION, payload: enabled });
  };

  const setHighContrast = (enabled) => {
    dispatch({ type: THEME_ACTIONS.SET_HIGH_CONTRAST, payload: enabled });
  };

  const toggleTheme = () => {
    const newTheme = state.actualTheme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT;
    setTheme(newTheme);
  };

  const resetPreferences = () => {
    dispatch({ type: THEME_ACTIONS.RESET_PREFERENCES });
  };

  const startCustomizing = () => {
    dispatch({ type: THEME_ACTIONS.SET_CUSTOMIZING, payload: true });
  };

  const stopCustomizing = () => {
    dispatch({ type: THEME_ACTIONS.SET_CUSTOMIZING, payload: false });
  };

  // Helper functions
  const isDark = () => state.actualTheme === THEMES.DARK;
  const isLight = () => state.actualTheme === THEMES.LIGHT;
  const isSystemTheme = () => state.theme === THEMES.SYSTEM;

  const getThemeColors = () => {
    const baseColors = {
      [THEMES.LIGHT]: {
        primary: '#667eea',
        secondary: '#a855f7',
        background: '#ffffff',
        surface: '#f8fafc',
        text: '#1f2937',
        textSecondary: '#6b7280',
      },
      [THEMES.DARK]: {
        primary: '#818cf8',
        secondary: '#c084fc',
        background: '#111827',
        surface: '#1f2937',
        text: '#f9fafb',
        textSecondary: '#d1d5db',
      },
    };

    return baseColors[state.actualTheme] || baseColors[THEMES.LIGHT];
  };

  const value = {
    // State
    ...state,
    
    // Actions
    setTheme,
    setColorScheme,
    setFontSize,
    setReducedMotion,
    setHighContrast,
    toggleTheme,
    resetPreferences,
    startCustomizing,
    stopCustomizing,
    
    // Helpers
    isDark,
    isLight,
    isSystemTheme,
    getThemeColors,
    
    // Constants
    THEMES,
    COLOR_SCHEMES,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
