import { useState, useEffect, useCallback } from 'react';

/**
 * Enhanced localStorage hook with JSON serialization, error handling, and sync
 */
export const useLocalStorage = (key, initialValue, options = {}) => {
  const {
    serialize = JSON.stringify,
    deserialize = JSON.parse,
    syncAcrossTabs = true,
    validateData = null,
    onError = null,
  } = options;

  // Get initial value from localStorage
  const getStoredValue = useCallback(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item === null) {
        return typeof initialValue === 'function' ? initialValue() : initialValue;
      }
      
      const parsedValue = deserialize(item);
      
      // Validate data if validator provided
      if (validateData && !validateData(parsedValue)) {
        console.warn(`Invalid data for key "${key}", using initial value`);
        return typeof initialValue === 'function' ? initialValue() : initialValue;
      }
      
      return parsedValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      onError?.(error, 'read');
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
  }, [key, initialValue, deserialize, validateData, onError]);

  const [storedValue, setStoredValue] = useState(getStoredValue);

  // Set value in localStorage
  const setValue = useCallback((value) => {
    try {
      const valueToStore = typeof value === 'function' ? value(storedValue) : value;
      
      // Validate data before storing
      if (validateData && !validateData(valueToStore)) {
        console.warn(`Attempted to store invalid data for key "${key}"`);
        return false;
      }
      
      setStoredValue(valueToStore);
      
      if (valueToStore === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, serialize(valueToStore));
      }
      
      return true;
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
      onError?.(error, 'write');
      return false;
    }
  }, [key, storedValue, serialize, validateData, onError]);

  // Remove value from localStorage
  const removeValue = useCallback(() => {
    try {
      setStoredValue(typeof initialValue === 'function' ? initialValue() : initialValue);
      window.localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
      onError?.(error, 'remove');
      return false;
    }
  }, [key, initialValue, onError]);

  // Check if key exists in localStorage
  const hasValue = useCallback(() => {
    return window.localStorage.getItem(key) !== null;
  }, [key]);

  // Get raw value from localStorage (without parsing)
  const getRawValue = useCallback(() => {
    return window.localStorage.getItem(key);
  }, [key]);

  // Sync across tabs/windows
  useEffect(() => {
    if (!syncAcrossTabs) return;

    const handleStorageChange = (e) => {
      if (e.key === key && e.storageArea === localStorage) {
        try {
          if (e.newValue === null) {
            setStoredValue(typeof initialValue === 'function' ? initialValue() : initialValue);
          } else {
            const newValue = deserialize(e.newValue);
            if (!validateData || validateData(newValue)) {
              setStoredValue(newValue);
            }
          }
        } catch (error) {
          console.warn(`Error syncing localStorage key "${key}":`, error);
          onError?.(error, 'sync');
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, initialValue, deserialize, validateData, syncAcrossTabs, onError]);

  // Reset to initial value on key change
  useEffect(() => {
    setStoredValue(getStoredValue());
  }, [getStoredValue]);

  return [storedValue, setValue, { removeValue, hasValue, getRawValue }];
};

// Hook for storing complex objects with schema validation
export const useStoredObject = (key, initialValue, schema = null) => {
  const validateSchema = useCallback((data) => {
    if (!schema) return true;
    
    try {
      // Simple schema validation - check if all required keys exist
      if (typeof schema === 'object' && schema.required) {
        return schema.required.every(field => data.hasOwnProperty(field));
      }
      
      // Custom validator function
      if (typeof schema === 'function') {
        return schema(data);
      }
      
      return true;
    } catch {
      return false;
    }
  }, [schema]);

  return useLocalStorage(key, initialValue, {
    validateData: validateSchema,
    onError: (error, operation) => {
      console.error(`Object storage error for "${key}" during ${operation}:`, error);
    },
  });
};

// Hook for storing arrays with optional item validation
export const useStoredArray = (key, initialValue = [], itemValidator = null) => {
  const validateArray = useCallback((data) => {
    if (!Array.isArray(data)) return false;
    
    if (itemValidator) {
      return data.every(itemValidator);
    }
    
    return true;
  }, [itemValidator]);

  const [array, setArray, { removeValue, hasValue }] = useLocalStorage(
    key, 
    initialValue, 
    { validateData: validateArray }
  );

  // Array-specific methods
  const addItem = useCallback((item) => {
    return setArray(prev => [...prev, item]);
  }, [setArray]);

  const removeItem = useCallback((index) => {
    return setArray(prev => prev.filter((_, i) => i !== index));
  }, [setArray]);

  const updateItem = useCallback((index, newItem) => {
    return setArray(prev => prev.map((item, i) => i === index ? newItem : item));
  }, [setArray]);

  const clearArray = useCallback(() => {
    return setArray([]);
  }, [setArray]);

  const findItem = useCallback((predicate) => {
    return array.find(predicate);
  }, [array]);

  const findItemIndex = useCallback((predicate) => {
    return array.findIndex(predicate);
  }, [array]);

  return [
    array,
    setArray,
    {
      addItem,
      removeItem,
      updateItem,
      clearArray,
      findItem,
      findItemIndex,
      removeValue,
      hasValue,
      length: array.length,
      isEmpty: array.length === 0,
    }
  ];
};

// Hook for storing user preferences with defaults
export const usePreferences = (key, defaultPreferences) => {
  const [preferences, setPreferences] = useStoredObject(
    key,
    defaultPreferences,
    {
      required: Object.keys(defaultPreferences),
    }
  );

  const updatePreference = useCallback((key, value) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value,
    }));
  }, [setPreferences]);

  const updateMultiplePreferences = useCallback((updates) => {
    setPreferences(prev => ({
      ...prev,
      ...updates,
    }));
  }, [setPreferences]);

  const resetPreferences = useCallback(() => {
    setPreferences(defaultPreferences);
  }, [setPreferences, defaultPreferences]);

  const getPreference = useCallback((key, fallback = null) => {
    return preferences[key] ?? fallback;
  }, [preferences]);

  return {
    preferences,
    setPreferences,
    updatePreference,
    updateMultiplePreferences,
    resetPreferences,
    getPreference,
  };
};

// Hook for caching API data with expiration
export const useCachedData = (key, fetcher, ttl = 5 * 60 * 1000) => {
  const [cache, setCache] = useLocalStorage(`cache_${key}`, null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const isExpired = useCallback(() => {
    if (!cache || !cache.timestamp) return true;
    return Date.now() - cache.timestamp > ttl;
  }, [cache, ttl]);

  const getData = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh && cache && !isExpired()) {
      return cache.data;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await fetcher();
      const cacheData = {
        data,
        timestamp: Date.now(),
      };
      
      setCache(cacheData);
      return data;
    } catch (err) {
      setError(err);
      // Return cached data if available, even if expired
      if (cache?.data) {
        return cache.data;
      }
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [cache, isExpired, fetcher, setCache]);

  const clearCache = useCallback(() => {
    setCache(null);
    setError(null);
  }, [setCache]);

  const refreshData = useCallback(() => {
    return getData(true);
  }, [getData]);

  useEffect(() => {
    // Auto-fetch on mount if no valid cache
    if (!cache || isExpired()) {
      getData();
    }
  }, [cache, isExpired, getData]);

  return {
    data: cache?.data || null,
    isLoading,
    error,
    getData,
    refreshData,
    clearCache,
    isExpired: isExpired(),
    lastUpdated: cache?.timestamp || null,
  };
};

// Hook for temporary storage (cleared on browser close)
export const useSessionStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading sessionStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      const valueToStore = typeof value === 'function' ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (valueToStore === undefined) {
        window.sessionStorage.removeItem(key);
      } else {
        window.sessionStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting sessionStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  const removeValue = useCallback(() => {
    try {
      setStoredValue(initialValue);
      window.sessionStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing sessionStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
};

// Utility function to check localStorage availability
export const isLocalStorageAvailable = () => {
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
};

// Utility function to get storage size
export const getStorageSize = () => {
  if (!isLocalStorageAvailable()) return 0;
  
  let total = 0;
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage[key].length + key.length;
    }
  }
  return total;
};

// Utility function to clear all app-specific storage
export const clearAppStorage = (appPrefix = 'mindbridge') => {
  if (!isLocalStorageAvailable()) return;
  
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(appPrefix)) {
      keysToRemove.push(key);
    }
  }
  
  keysToRemove.forEach(key => localStorage.removeItem(key));
};

export default useLocalStorage;
