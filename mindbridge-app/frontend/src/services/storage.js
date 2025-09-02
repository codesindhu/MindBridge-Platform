/**
 * Comprehensive storage service for MindBridge application
 * Handles localStorage, sessionStorage, and memory storage with encryption support
 */

// Storage keys
export const STORAGE_KEYS = {
  // Authentication
  ACCESS_TOKEN: 'mindbridge_access_token',
  REFRESH_TOKEN: 'mindbridge_refresh_token',
  USER_DATA: 'mindbridge_user_data',
  
  // Preferences
  THEME_PREFERENCES: 'mindbridge_theme_preferences',
  NOTIFICATION_PREFERENCES: 'mindbridge_notification_preferences',
  CHAT_PREFERENCES: 'mindbridge_chat_preferences',
  
  // Application State
  LAST_ACTIVE: 'mindbridge_last_active',
  MOOD_ENTRIES_CACHE: 'mindbridge_mood_entries_cache',
  CHAT_DRAFTS: 'mindbridge_chat_drafts',
  
  // Analytics
  ANALYTICS_CACHE: 'mindbridge_analytics_cache',
  USER_STATS_CACHE: 'mindbridge_user_stats_cache',
  
  // Temporary Data
  FORM_DATA: 'mindbridge_form_data',
  SEARCH_HISTORY: 'mindbridge_search_history',
  
  // Settings
  ACCESSIBILITY_SETTINGS: 'mindbridge_accessibility_settings',
  PRIVACY_SETTINGS: 'mindbridge_privacy_settings',
};

// Storage types
export const STORAGE_TYPES = {
  LOCAL: 'localStorage',
  SESSION: 'sessionStorage',
  MEMORY: 'memory',
};

class StorageService {
  constructor() {
    this.memoryStorage = new Map();
    this.encryptionKey = null;
    this.isAvailable = {
      localStorage: this._checkAvailability('localStorage'),
      sessionStorage: this._checkAvailability('sessionStorage'),
    };
  }

  /**
   * Check if storage type is available
   */
  _checkAvailability(type) {
    try {
      const storage = window[type];
      const test = '__storage_test__';
      storage.setItem(test, test);
      storage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get storage instance
   */
  _getStorage(type) {
    switch (type) {
      case STORAGE_TYPES.LOCAL:
        return this.isAvailable.localStorage ? localStorage : this.memoryStorage;
      case STORAGE_TYPES.SESSION:
        return this.isAvailable.sessionStorage ? sessionStorage : this.memoryStorage;
      case STORAGE_TYPES.MEMORY:
      default:
        return this.memoryStorage;
    }
  }

  /**
   * Set item in storage
   */
  setItem(key, value, storageType = STORAGE_TYPES.LOCAL, encrypt = false) {
    try {
      const storage = this._getStorage(storageType);
      let processedValue = value;

      // Serialize objects
      if (typeof value === 'object' && value !== null) {
        processedValue = JSON.stringify(value);
      }

      // Encrypt if requested
      if (encrypt && this.encryptionKey) {
        processedValue = this._encrypt(processedValue);
      }

      // Handle memory storage differently
      if (storage instanceof Map) {
        storage.set(key, processedValue);
      } else {
        storage.setItem(key, processedValue);
      }

      // Set expiration if specified
      if (arguments.length > 4 && arguments[4]) {
        const expirationTime = Date.now() + arguments[4];
        this.setItem(`${key}_expiry`, expirationTime, storageType);
      }

      return true;
    } catch (error) {
      console.error('Storage setItem error:', error);
      return false;
    }
  }

  /**
   * Get item from storage
   */
  getItem(key, storageType = STORAGE_TYPES.LOCAL, decrypt = false, defaultValue = null) {
    try {
      const storage = this._getStorage(storageType);
      
      // Check expiration
      const expiryKey = `${key}_expiry`;
      const expiry = this.getItem(expiryKey, storageType, false, null);
      if (expiry && Date.now() > expiry) {
        this.removeItem(key, storageType);
        this.removeItem(expiryKey, storageType);
        return defaultValue;
      }

      let value;
      
      // Handle memory storage differently
      if (storage instanceof Map) {
        value = storage.get(key);
      } else {
        value = storage.getItem(key);
      }

      if (value === null || value === undefined) {
        return defaultValue;
      }

      // Decrypt if requested
      if (decrypt && this.encryptionKey) {
        value = this._decrypt(value);
      }

      // Try to parse JSON
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      console.error('Storage getItem error:', error);
      return defaultValue;
    }
  }

  /**
   * Remove item from storage
   */
  removeItem(key, storageType = STORAGE_TYPES.LOCAL) {
    try {
      const storage = this._getStorage(storageType);
      
      if (storage instanceof Map) {
        storage.delete(key);
      } else {
        storage.removeItem(key);
      }

      // Also remove expiry
      const expiryKey = `${key}_expiry`;
      if (storage instanceof Map) {
        storage.delete(expiryKey);
      } else {
        storage.removeItem(expiryKey);
      }

      return true;
    } catch (error) {
      console.error('Storage removeItem error:', error);
      return false;
    }
  }

  /**
   * Check if item exists
   */
  hasItem(key, storageType = STORAGE_TYPES.LOCAL) {
    try {
      const storage = this._getStorage(storageType);
      
      if (storage instanceof Map) {
        return storage.has(key);
      } else {
        return storage.getItem(key) !== null;
      }
    } catch (error) {
      console.error('Storage hasItem error:', error);
      return false;
    }
  }

  /**
   * Clear all items with prefix
   */
  clearPrefix(prefix, storageType = STORAGE_TYPES.LOCAL) {
    try {
      const storage = this._getStorage(storageType);
      
      if (storage instanceof Map) {
        for (const key of storage.keys()) {
          if (key.startsWith(prefix)) {
            storage.delete(key);
          }
        }
      } else {
        const keysToRemove = [];
        for (let i = 0; i < storage.length; i++) {
          const key = storage.key(i);
          if (key && key.startsWith(prefix)) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach(key => storage.removeItem(key));
      }
      
      return true;
    } catch (error) {
      console.error('Storage clearPrefix error:', error);
      return false;
    }
  }

  /**
   * Get all keys with prefix
   */
  getKeysWithPrefix(prefix, storageType = STORAGE_TYPES.LOCAL) {
    try {
      const storage = this._getStorage(storageType);
      const keys = [];
      
      if (storage instanceof Map) {
        for (const key of storage.keys()) {
          if (key.startsWith(prefix)) {
            keys.push(key);
          }
        }
      } else {
        for (let i = 0; i < storage.length; i++) {
          const key = storage.key(i);
          if (key && key.startsWith(prefix)) {
            keys.push(key);
          }
        }
      }
      
      return keys;
    } catch (error) {
      console.error('Storage getKeysWithPrefix error:', error);
      return [];
    }
  }

  /**
   * Get storage size in bytes
   */
  getStorageSize(storageType = STORAGE_TYPES.LOCAL) {
    try {
      const storage = this._getStorage(storageType);
      let size = 0;
      
      if (storage instanceof Map) {
        for (const [key, value] of storage) {
          size += key.length + (value ? value.length : 0);
        }
      } else {
        for (let i = 0; i < storage.length; i++) {
          const key = storage.key(i);
          const value = storage.getItem(key);
          if (key && value) {
            size += key.length + value.length;
          }
        }
      }
      
      return size;
    } catch (error) {
      console.error('Storage getStorageSize error:', error);
      return 0;
    }
  }

  /**
   * Simple encryption (for demo purposes - use proper encryption in production)
   */
  _encrypt(text) {
    if (!this.encryptionKey) return text;
    
    // Simple XOR encryption (NOT for production use)
    let encrypted = '';
    for (let i = 0; i < text.length; i++) {
      encrypted += String.fromCharCode(
        text.charCodeAt(i) ^ this.encryptionKey.charCodeAt(i % this.encryptionKey.length)
      );
    }
    return btoa(encrypted);
  }

  /**
   * Simple decryption
   */
  _decrypt(encryptedText) {
    if (!this.encryptionKey) return encryptedText;
    
    try {
      const encrypted = atob(encryptedText);
      let decrypted = '';
      
      for (let i = 0; i < encrypted.length; i++) {
        decrypted += String.fromCharCode(
          encrypted.charCodeAt(i) ^ this.encryptionKey.charCodeAt(i % this.encryptionKey.length)
        );
      }
      
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      return encryptedText;
    }
  }

  /**
   * Set encryption key
   */
  setEncryptionKey(key) {
    this.encryptionKey = key;
  }

  /**
   * Backup storage data
   */
  backup(storageType = STORAGE_TYPES.LOCAL) {
    try {
      const storage = this._getStorage(storageType);
      const backup = {};
      
      if (storage instanceof Map) {
        for (const [key, value] of storage) {
          backup[key] = value;
        }
      } else {
        for (let i = 0; i < storage.length; i++) {
          const key = storage.key(i);
          if (key) {
            backup[key] = storage.getItem(key);
          }
        }
      }
      
      return backup;
    } catch (error) {
      console.error('Storage backup error:', error);
      return {};
    }
  }

  /**
   * Restore storage data
   */
  restore(backupData, storageType = STORAGE_TYPES.LOCAL) {
    try {
      const storage = this._getStorage(storageType);
      
      for (const [key, value] of Object.entries(backupData)) {
        if (storage instanceof Map) {
          storage.set(key, value);
        } else {
          storage.setItem(key, value);
        }
      }
      
      return true;
    } catch (error) {
      console.error('Storage restore error:', error);
      return false;
    }
  }
}

// Create singleton instance
export const storageService = new StorageService();

// Token service for authentication
export const tokenService = {
  setTokens({ accessToken, refreshToken }) {
    storageService.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken, STORAGE_TYPES.LOCAL, true);
    if (refreshToken) {
      storageService.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken, STORAGE_TYPES.LOCAL, true);
    }
  },

  getAccessToken() {
    return storageService.getItem(STORAGE_KEYS.ACCESS_TOKEN, STORAGE_TYPES.LOCAL, true);
  },

  getRefreshToken() {
    return storageService.getItem(STORAGE_KEYS.REFRESH_TOKEN, STORAGE_TYPES.LOCAL, true);
  },

  clearTokens() {
    storageService.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    storageService.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  },

  isTokenExpired(token) {
    if (!token) return true;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Date.now() >= payload.exp * 1000;
    } catch {
      return true;
    }
  },

  getTokenPayload(token) {
    if (!token) return null;
    
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }
};

// User data service
export const userDataService = {
  setUser(userData) {
    return storageService.setItem(STORAGE_KEYS.USER_DATA, userData, STORAGE_TYPES.LOCAL);
  },

  getUser() {
    return storageService.getItem(STORAGE_KEYS.USER_DATA, STORAGE_TYPES.LOCAL, false, null);
  },

  updateUser(updates) {
    const currentUser = this.getUser();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updates };
      return this.setUser(updatedUser);
    }
    return false;
  },

  clearUser() {
    return storageService.removeItem(STORAGE_KEYS.USER_DATA);
  }
};

// Preferences service
export const preferencesService = {
  getThemePreferences() {
    return storageService.getItem(STORAGE_KEYS.THEME_PREFERENCES, STORAGE_TYPES.LOCAL, false, {
      theme: 'system',
      colorScheme: 'default',
      fontSize: 'medium',
      reducedMotion: false,
      highContrast: false,
    });
  },

  setThemePreferences(preferences) {
    return storageService.setItem(STORAGE_KEYS.THEME_PREFERENCES, preferences);
  },

  getNotificationPreferences() {
    return storageService.getItem(STORAGE_KEYS.NOTIFICATION_PREFERENCES, STORAGE_TYPES.LOCAL, false, {
      email: true,
      push: true,
      sound: true,
      crisis: true,
      newMatches: true,
      reminders: true,
      followUps: true,
    });
  },

  setNotificationPreferences(preferences) {
    return storageService.setItem(STORAGE_KEYS.NOTIFICATION_PREFERENCES, preferences);
  },

  getChatPreferences() {
    return storageService.getItem(STORAGE_KEYS.CHAT_PREFERENCES, STORAGE_TYPES.LOCAL, false, {
      enterToSend: true,
      showTypingIndicators: true,
      soundEnabled: true,
      showTimestamps: true,
      compactMode: false,
    });
  },

  setChatPreferences(preferences) {
    return storageService.setItem(STORAGE_KEYS.CHAT_PREFERENCES, preferences);
  }
};

// Cache service for application data
export const cacheService = {
  set(key, data, ttl = 300000) { // 5 minutes default TTL
    const cacheData = {
      data,
      timestamp: Date.now(),
      ttl,
    };
    return storageService.setItem(`cache_${key}`, cacheData);
  },

  get(key) {
    const cached = storageService.getItem(`cache_${key}`, STORAGE_TYPES.LOCAL, false, null);
    
    if (!cached) return null;

    // Check if expired
    if (Date.now() - cached.timestamp > cached.ttl) {
      this.remove(key);
      return null;
    }

    return cached.data;
  },

  remove(key) {
    return storageService.removeItem(`cache_${key}`);
  },

  clear() {
    return storageService.clearPrefix('cache_');
  },

  isExpired(key) {
    const cached = storageService.getItem(`cache_${key}`, STORAGE_TYPES.LOCAL, false, null);
    
    if (!cached) return true;
    return Date.now() - cached.timestamp > cached.ttl;
  }
};

// Cleanup service for expired data
export const cleanupService = {
  cleanExpiredItems() {
    // Clean expired cache items
    const cacheKeys = storageService.getKeysWithPrefix('cache_');
    let cleanedCount = 0;

    cacheKeys.forEach(key => {
      const baseKey = key.replace('cache_', '');
      if (cacheService.isExpired(baseKey)) {
        cacheService.remove(baseKey);
        cleanedCount++;
      }
    });

    // Clean expired tokens
    const accessToken = tokenService.getAccessToken();
    if (accessToken && tokenService.isTokenExpired(accessToken)) {
      tokenService.clearTokens();
      userDataService.clearUser();
    }

    return cleanedCount;
  },

  scheduleCleanup() {
    // Run cleanup every hour
    setInterval(() => {
      this.cleanExpiredItems();
    }, 3600000);
  }
};

// Initialize cleanup
cleanupService.scheduleCleanup();

export default storageService;
