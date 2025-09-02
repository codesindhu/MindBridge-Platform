import { forwardRef, useState, useId } from 'react';
import { motion } from 'framer-motion';
import { EyeIcon, EyeSlashIcon, ExclamationCircleIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';

const Input = forwardRef(({
  label,
  type = 'text',
  placeholder,
  error,
  helperText,
  success,
  disabled = false,
  required = false,
  fullWidth = true,
  size = 'md',
  variant = 'default',
  leftIcon,
  rightIcon,
  rightElement,
  className,
  containerClassName,
  labelClassName,
  onFocus,
  onBlur,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const id = useId();

  const baseClasses = 'block w-full rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    default: 'border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:border-primary-500 focus:ring-primary-500',
    filled: 'border-transparent bg-gray-100 text-gray-900 placeholder-gray-500 focus:bg-white focus:border-primary-500 focus:ring-primary-500',
    underlined: 'border-0 border-b-2 border-gray-300 bg-transparent rounded-none px-0 focus:border-primary-500 focus:ring-0',
  };

  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-4 py-4 text-base',
  };

  const errorClasses = error 
    ? 'border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50' 
    : '';
  
  const successClasses = success && !error
    ? 'border-green-300 focus:border-green-500 focus:ring-green-500 bg-green-50'
    : '';

  const inputClasses = clsx(
    baseClasses,
    variants[variant],
    sizes[size],
    errorClasses || successClasses,
    leftIcon && 'pl-10',
    (rightIcon || rightElement || type === 'password') && 'pr-10',
    fullWidth ? 'w-full' : '',
    className
  );

  const handleFocus = (e) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const inputType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div className={clsx('relative', containerClassName)}>
      {/* Label */}
      {label && (
        <label 
          htmlFor={id} 
          className={clsx(
            'block text-sm font-medium mb-2',
            error ? 'text-red-700' : success ? 'text-green-700' : 'text-gray-700',
            labelClassName
          )}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Input Container */}
      <div className="relative">
        {/* Left Icon */}
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className={clsx(
              'h-5 w-5',
              error ? 'text-red-400' : success ? 'text-green-400' : 'text-gray-400'
            )}>
              {leftIcon}
            </span>
          </div>
        )}

        {/* Input Field */}
        <motion.input
          ref={ref}
          id={id}
          type={inputType}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={inputClasses}
          onFocus={handleFocus}
          onBlur={handleBlur}
          animate={isFocused ? { scale: 1.01 } : { scale: 1 }}
          transition={{ duration: 0.2 }}
          {...props}
        />

        {/* Right Side Elements */}
        <div className="absolute inset-y-0 right-0 flex items-center">
          {/* Status Icons */}
          {error && (
            <ExclamationCircleIcon className="h-5 w-5 text-red-400 mr-3" />
          )}
          {success && !error && (
            <CheckCircleIcon className="h-5 w-5 text-green-400 mr-3" />
          )}

          {/* Password Toggle */}
          {type === 'password' && (
            <button
              type="button"
              className="mr-3 text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600 transition-colors duration-200"
              onClick={togglePasswordVisibility}
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          )}

          {/* Right Icon */}
          {rightIcon && (
            <span className="mr-3 h-5 w-5 text-gray-400">
              {rightIcon}
            </span>
          )}

          {/* Custom Right Element */}
          {rightElement && (
            <div className="mr-3">
              {rightElement}
            </div>
          )}
        </div>
      </div>

      {/* Helper Text or Error Message */}
      {(error || helperText || success) && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-2"
        >
          {error && (
            <p className="text-sm text-red-600 flex items-center">
              <ExclamationCircleIcon className="h-4 w-4 mr-1 flex-shrink-0" />
              {error}
            </p>
          )}
          {success && !error && (
            <p className="text-sm text-green-600 flex items-center">
              <CheckCircleIcon className="h-4 w-4 mr-1 flex-shrink-0" />
              {typeof success === 'string' ? success : 'Valid input'}
            </p>
          )}
          {helperText && !error && !success && (
            <p className="text-sm text-gray-600">
              {helperText}
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
});

Input.displayName = 'Input';

// Textarea component with similar styling
export const Textarea = forwardRef(({
  label,
  error,
  helperText,
  success,
  rows = 4,
  resize = 'vertical',
  className,
  ...props
}, ref) => {
  const id = useId();
  
  const resizeClasses = {
    none: 'resize-none',
    vertical: 'resize-y',
    horizontal: 'resize-x',
    both: 'resize',
  };

  const baseClasses = 'block w-full rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3';
  
  const errorClasses = error 
    ? 'border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50' 
    : '';

  const textareaClasses = clsx(
    baseClasses,
    errorClasses,
    resizeClasses[resize],
    className
  );

  return (
    <div className="relative">
      {label && (
        <label 
          htmlFor={id} 
          className={clsx(
            'block text-sm font-medium mb-2',
            error ? 'text-red-700' : 'text-gray-700'
          )}
        >
          {label}
        </label>
      )}
      
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        className={textareaClasses}
        {...props}
      />

      {(error || helperText || success) && (
        <div className="mt-2">
          {error && (
            <p className="text-sm text-red-600 flex items-center">
              <ExclamationCircleIcon className="h-4 w-4 mr-1 flex-shrink-0" />
              {error}
            </p>
          )}
          {success && !error && (
            <p className="text-sm text-green-600">
              {typeof success === 'string' ? success : 'Valid input'}
            </p>
          )}
          {helperText && !error && (
            <p className="text-sm text-gray-600">
              {helperText}
            </p>
          )}
        </div>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';

export default Input;
