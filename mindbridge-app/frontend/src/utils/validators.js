/**
 * Validation utility functions for MindBridge application
 * Handles form validation, data validation, and security checks
 */

import { 
  VALIDATION_CONSTANTS,
  AUTH_CONSTANTS,
  CHAT_CONSTANTS,
  FILE_CONSTANTS,
} from './constants';

// Email Validation
export const emailValidators = {
  /**
   * Validate email format
   */
  isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    return VALIDATION_CONSTANTS.EMAIL_REGEX.test(email.trim());
  },

  /**
   * Validate email with detailed feedback
   */
  validateEmail(email) {
    const trimmedEmail = email?.trim() || '';
    
    if (!trimmedEmail) {
      return { isValid: false, message: 'Email is required' };
    }
    
    if (trimmedEmail.length > 254) {
      return { isValid: false, message: 'Email is too long' };
    }
    
    if (!this.isValidEmail(trimmedEmail)) {
      return { isValid: false, message: 'Please enter a valid email address' };
    }
    
    return { isValid: true, message: '' };
  },

  /**
   * Check for common email typos
   */
  suggestEmailCorrection(email) {
    if (!email) return null;
    
    const commonDomains = [
      'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 
      'icloud.com', 'protonmail.com', 'aol.com'
    ];
    
    const commonTypos = {
      'gmial.com': 'gmail.com',
      'gmai.com': 'gmail.com',
      'gmail.co': 'gmail.com',
      'yahooo.com': 'yahoo.com',
      'yahoo.co': 'yahoo.com',
      'hotmai.com': 'hotmail.com',
      'hotmail.co': 'hotmail.com',
    };
    
    const [localPart, domain] = email.split('@');
    if (!domain) return null;
    
    // Check for direct typo matches
    if (commonTypos[domain.toLowerCase()]) {
      return `${localPart}@${commonTypos[domain.toLowerCase()]}`;
    }
    
    // Check for similar domains
    for (const correctDomain of commonDomains) {
      if (this.isSimilarDomain(domain, correctDomain)) {
        return `${localPart}@${correctDomain}`;
      }
    }
    
    return null;
  },

  /**
   * Check if two domains are similar (simple Levenshtein-like check)
   */
  isSimilarDomain(domain1, domain2) {
    const d1 = domain1.toLowerCase();
    const d2 = domain2.toLowerCase();
    
    if (Math.abs(d1.length - d2.length) > 2) return false;
    
    let differences = 0;
    const minLength = Math.min(d1.length, d2.length);
    
    for (let i = 0; i < minLength; i++) {
      if (d1[i] !== d2[i]) differences++;
      if (differences > 2) return false;
    }
    
    return differences <= 2;
  },
};

// Password Validation
export const passwordValidators = {
  /**
   * Validate password strength
   */
  validatePassword(password) {
    const errors = [];
    const requirements = AUTH_CONSTANTS.PASSWORD_REQUIREMENTS;
    
    if (!password) {
      return { 
        isValid: false, 
        strength: 0, 
        errors: ['Password is required'],
        suggestions: []
      };
    }
    
    // Length check
    if (password.length < requirements.MIN_LENGTH) {
      errors.push(`Password must be at least ${requirements.MIN_LENGTH} characters long`);
    }
    
    if (password.length > requirements.MAX_LENGTH) {
      errors.push(`Password must be no more than ${requirements.MAX_LENGTH} characters long`);
    }
    
    // Character requirements
    if (requirements.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (requirements.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (requirements.REQUIRE_NUMBERS && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (requirements.REQUIRE_SPECIAL_CHARS && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    // Forbidden passwords
    if (requirements.FORBIDDEN_PASSWORDS.includes(password.toLowerCase())) {
      errors.push('This password is too common and not allowed');
    }
    
    // Common patterns
    if (/^(.)\1{7,}$/.test(password)) {
      errors.push('Password cannot be the same character repeated');
    }
    
    if (/123456|abcdef|qwerty/i.test(password)) {
      errors.push('Password cannot contain common sequences');
    }
    
    const strength = this.calculatePasswordStrength(password);
    const suggestions = this.getPasswordSuggestions(password, errors);
    
    return {
      isValid: errors.length === 0,
      strength,
      errors,
      suggestions,
    };
  },

  /**
   * Calculate password strength (0-4)
   */
  calculatePasswordStrength(password) {
    if (!password) return 0;
    
    let strength = 0;
    
    // Length bonus
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    
    // Character variety
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength++;
    
    // Penalty for common patterns
    if (/(.)\1{2,}/.test(password)) strength--;
    if (/123|abc|qwe/i.test(password)) strength--;
    
    return Math.max(0, Math.min(4, strength));
  },

  /**
   * Get password improvement suggestions
   */
  getPasswordSuggestions(password, errors) {
    const suggestions = [];
    
    if (password.length < 12) {
      suggestions.push('Consider using a longer password (12+ characters)');
    }
    
    if (!/[A-Z]/.test(password)) {
      suggestions.push('Add uppercase letters');
    }
    
    if (!/\d/.test(password)) {
      suggestions.push('Add numbers');
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      suggestions.push('Add special characters');
    }
    
    if (errors.length === 0) {
      suggestions.push('Consider using a passphrase with multiple words');
    }
    
    return suggestions;
  },

  /**
   * Check if passwords match
   */
  validatePasswordMatch(password, confirmPassword) {
    if (!confirmPassword) {
      return { isValid: false, message: 'Please confirm your password' };
    }
    
    if (password !== confirmPassword) {
      return { isValid: false, message: 'Passwords do not match' };
    }
    
    return { isValid: true, message: '' };
  },
};

// Username Validation
export const usernameValidators = {
  /**
   * Validate username
   */
  validateUsername(username) {
    const trimmedUsername = username?.trim() || '';
    
    if (!trimmedUsername) {
      return { isValid: false, message: 'Username is required' };
    }
    
    const { MIN_LENGTH, MAX_LENGTH, FORBIDDEN_USERNAMES } = VALIDATION_CONSTANTS.USERNAME;
    
    if (trimmedUsername.length < MIN_LENGTH) {
      return { isValid: false, message: `Username must be at least ${MIN_LENGTH} characters long` };
    }
    
    if (trimmedUsername.length > MAX_LENGTH) {
      return { isValid: false, message: `Username must be no more than ${MAX_LENGTH} characters long` };
    }
    
    if (!VALIDATION_CONSTANTS.USERNAME_REGEX.test(trimmedUsername)) {
      return { isValid: false, message: 'Username can only contain letters, numbers, and underscores' };
    }
    
    if (FORBIDDEN_USERNAMES.includes(trimmedUsername.toLowerCase())) {
      return { isValid: false, message: 'This username is not available' };
    }
    
    if (/^\d+$/.test(trimmedUsername)) {
      return { isValid: false, message: 'Username cannot be only numbers' };
    }
    
    return { isValid: true, message: '' };
  },

  /**
   * Generate username suggestions
   */
  generateUsernameSuggestions(displayName, email) {
    const suggestions = [];
    
    if (displayName) {
      const cleanName = displayName.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (cleanName.length >= 3) {
        suggestions.push(cleanName);
        suggestions.push(cleanName + Math.floor(Math.random() * 100));
      }
    }
    
    if (email) {
      const [localPart] = email.split('@');
      const cleanLocal = localPart.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (cleanLocal.length >= 3) {
        suggestions.push(cleanLocal);
        suggestions.push(cleanLocal + Math.floor(Math.random() * 100));
      }
    }
    
    return suggestions.slice(0, 5);
  },
};

// Phone Validation
export const phoneValidators = {
  /**
   * Validate phone number
   */
  validatePhone(phone) {
    if (!phone) {
      return { isValid: false, message: 'Phone number is required' };
    }
    
    const cleanPhone = phone.replace(/\s/g, '');
    
    if (!VALIDATION_CONSTANTS.PHONE_REGEX.test(cleanPhone)) {
      return { isValid: false, message: 'Please enter a valid phone number' };
    }
    
    return { isValid: true, message: '' };
  },

  /**
   * Format phone number for display
   */
  formatPhone(phone) {
    if (!phone) return '';
    
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    
    if (cleaned.length === 11 && cleaned[0] === '1') {
      return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
    }
    
    return phone;
  },
};

// URL Validation
export const urlValidators = {
  /**
   * Validate URL
   */
  validateURL(url) {
    if (!url) return { isValid: true, message: '' };
    
    if (!VALIDATION_CONSTANTS.URL_REGEX.test(url)) {
      return { isValid: false, message: 'Please enter a valid URL starting with http:// or https://' };
    }
    
    return { isValid: true, message: '' };
  },

  /**
   * Sanitize URL
   */
  sanitizeURL(url) {
    if (!url) return '';
    
    let sanitized = url.trim();
    
    if (!sanitized.startsWith('http://') && !sanitized.startsWith('https://')) {
      sanitized = 'https://' + sanitized;
    }
    
    return sanitized;
  },
};

// Text Content Validation
export const textValidators = {
  /**
   * Validate text length
   */
  validateTextLength(text, minLength = 0, maxLength = Infinity, fieldName = 'Text') {
    const length = text?.length || 0;
    
    if (minLength > 0 && length < minLength) {
      return { isValid: false, message: `${fieldName} must be at least ${minLength} characters long` };
    }
    
    if (length > maxLength) {
      return { isValid: false, message: `${fieldName} must be no more than ${maxLength} characters long` };
    }
    
    return { isValid: true, message: '' };
  },

  /**
   * Validate display name
   */
  validateDisplayName(displayName) {
    return this.validateTextLength(
      displayName?.trim(),
      1,
      VALIDATION_CONSTANTS.DISPLAY_NAME_MAX_LENGTH,
      'Display name'
    );
  },

  /**
   * Validate bio
   */
  validateBio(bio) {
    return this.validateTextLength(
      bio?.trim(),
      0,
      VALIDATION_CONSTANTS.BIO_MAX_LENGTH,
      'Bio'
    );
  },

  /**
   * Check for profanity (basic implementation)
   */
  containsProfanity(text) {
    if (!text) return false;
    
    const profanityWords = [
      // This would be a more comprehensive list in production
      'spam', 'scam', 'fake'
    ];
    
    const lowerText = text.toLowerCase();
    return profanityWords.some(word => lowerText.includes(word));
  },

  /**
   * Validate chat message
   */
  validateChatMessage(message) {
    if (!message?.trim()) {
      return { isValid: false, message: 'Message cannot be empty' };
    }
    
    const lengthValidation = this.validateTextLength(
      message.trim(),
      1,
      CHAT_CONSTANTS.MESSAGE_LIMITS.MAX_LENGTH,
      'Message'
    );
    
    if (!lengthValidation.isValid) {
      return lengthValidation;
    }
    
    if (this.containsProfanity(message)) {
      return { isValid: false, message: 'Message contains inappropriate content' };
    }
    
    return { isValid: true, message: '' };
  },
};

// File Validation
export const fileValidators = {
  /**
   * Validate file type
   */
  validateFileType(file, allowedTypes) {
    if (!file) {
      return { isValid: false, message: 'Please select a file' };
    }
    
    if (!allowedTypes.includes(file.type)) {
      const allowedExtensions = allowedTypes.map(type => {
        const parts = type.split('/');
        return parts[1] || type;
      }).join(', ');
      
      return { 
        isValid: false, 
        message: `File type not allowed. Allowed types: ${allowedExtensions}` 
      };
    }
    
    return { isValid: true, message: '' };
  },

  /**
   * Validate file size
   */
  validateFileSize(file, maxSize) {
    if (!file) {
      return { isValid: false, message: 'Please select a file' };
    }
    
    if (file.size > maxSize) {
      const maxSizeMB = Math.round(maxSize / (1024 * 1024));
      return { 
        isValid: false, 
        message: `File size must be less than ${maxSizeMB}MB` 
      };
    }
    
    return { isValid: true, message: '' };
  },

  /**
   * Validate image file
   */
  validateImage(file) {
    const typeValidation = this.validateFileType(file, FILE_CONSTANTS.ALLOWED_IMAGE_TYPES);
    if (!typeValidation.isValid) return typeValidation;
    
    return this.validateFileSize(file, FILE_CONSTANTS.MAX_SIZES.IMAGE);
  },

  /**
   * Validate avatar image
   */
  validateAvatar(file) {
    const typeValidation = this.validateFileType(file, FILE_CONSTANTS.ALLOWED_IMAGE_TYPES);
    if (!typeValidation.isValid) return typeValidation;
    
    const sizeValidation = this.validateFileSize(file, FILE_CONSTANTS.MAX_SIZES.AVATAR);
    if (!sizeValidation.isValid) return sizeValidation;
    
    // Additional avatar-specific validations could go here
    // e.g., minimum dimensions, aspect ratio, etc.
    
    return { isValid: true, message: '' };
  },

  /**
   * Validate multiple files
   */
  validateMultipleFiles(files, allowedTypes, maxSize, maxCount = 5) {
    if (!files || files.length === 0) {
      return { isValid: false, message: 'Please select at least one file' };
    }
    
    if (files.length > maxCount) {
      return { isValid: false, message: `You can only upload up to ${maxCount} files` };
    }
    
    for (let i = 0; i < files.length; i++) {
      const typeValidation = this.validateFileType(files[i], allowedTypes);
      if (!typeValidation.isValid) {
        return { ...typeValidation, message: `File ${i + 1}: ${typeValidation.message}` };
      }
      
      const sizeValidation = this.validateFileSize(files[i], maxSize);
      if (!sizeValidation.isValid) {
        return { ...sizeValidation, message: `File ${i + 1}: ${sizeValidation.message}` };
      }
    }
    
    return { isValid: true, message: '' };
  },
};

// Mood Validation
export const moodValidators = {
  /**
   * Validate mood score
   */
  validateMoodScore(score) {
    if (typeof score !== 'number' || isNaN(score)) {
      return { isValid: false, message: 'Please select a mood rating' };
    }
    
    if (score < 1 || score > 10) {
      return { isValid: false, message: 'Mood rating must be between 1 and 10' };
    }
    
    return { isValid: true, message: '' };
  },

  /**
   * Validate mood entry
   */
  validateMoodEntry(entry) {
    const { moodScore, notes } = entry;
    
    const scoreValidation = this.validateMoodScore(moodScore);
    if (!scoreValidation.isValid) return scoreValidation;
    
    if (notes && notes.length > 500) {
      return { isValid: false, message: 'Notes must be 500 characters or less' };
    }
    
    return { isValid: true, message: '' };
  },
};

// Form Validation Helpers
export const formValidators = {
  /**
   * Validate entire form
   */
  validateForm(formData, validationRules) {
    const errors = {};
    let isValid = true;
    
    for (const [field, rules] of Object.entries(validationRules)) {
      const value = formData[field];
      
      for (const rule of rules) {
        const result = rule(value);
        if (!result.isValid) {
          errors[field] = result.message;
          isValid = false;
          break; // Stop at first error for this field
        }
      }
    }
    
    return { isValid, errors };
  },

  /**
   * Create required field validator
   */
  required(fieldName = 'Field') {
    return (value) => {
      if (!value || (typeof value === 'string' && !value.trim())) {
        return { isValid: false, message: `${fieldName} is required` };
      }
      return { isValid: true, message: '' };
    };
  },

  /**
   * Create email validator
   */
  email() {
    return (value) => emailValidators.validateEmail(value);
  },

  /**
   * Create password validator
   */
  password() {
    return (value) => {
      const result = passwordValidators.validatePassword(value);
      return { 
        isValid: result.isValid, 
        message: result.errors.join(', ') 
      };
    };
  },

  /**
   * Create min length validator
   */
  minLength(min, fieldName = 'Field') {
    return (value) => {
      const length = value?.length || 0;
      if (length < min) {
        return { isValid: false, message: `${fieldName} must be at least ${min} characters long` };
      }
      return { isValid: true, message: '' };
    };
  },

  /**
   * Create max length validator
   */
  maxLength(max, fieldName = 'Field') {
    return (value) => {
      const length = value?.length || 0;
      if (length > max) {
        return { isValid: false, message: `${fieldName} must be no more than ${max} characters long` };
      }
      return { isValid: true, message: '' };
    };
  },
};

// Export all validators
export default {
  email: emailValidators,
  password: passwordValidators,
  username: usernameValidators,
  phone: phoneValidators,
  url: urlValidators,
  text: textValidators,
  file: fileValidators,
  mood: moodValidators,
  form: formValidators,
};
