import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import LoadingSpinner from './LoadingSpinner';

const Button = forwardRef(({ 
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  onClick,
  type = 'button',
  className,
  ...props
}, ref) => {
  
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none';
  
  const variants = {
    primary: 'bg-primary-600 hover:bg-primary-700 text-white shadow-lg hover:shadow-xl focus:ring-primary-500',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-900 focus:ring-gray-500',
    success: 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl focus:ring-green-500',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl focus:ring-red-500',
    warning: 'bg-yellow-500 hover:bg-yellow-600 text-white shadow-lg hover:shadow-xl focus:ring-yellow-500',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700 border border-gray-300 focus:ring-gray-500',
    outline: 'bg-transparent hover:bg-primary-50 text-primary-700 border border-primary-300 focus:ring-primary-500',
    link: 'bg-transparent hover:bg-gray-100 text-primary-600 hover:text-primary-700 focus:ring-primary-500 rounded-md',
    crisis: 'bg-crisis-600 hover:bg-crisis-700 text-white shadow-lg hover:shadow-xl focus:ring-crisis-500 animate-pulse',
  };

  const sizes = {
    xs: 'px-2.5 py-1.5 text-xs',
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-4 py-3 text-base',
    xl: 'px-6 py-3 text-base',
  };

  const classes = clsx(
    baseClasses,
    variants[variant],
    sizes[size],
    fullWidth && 'w-full',
    className
  );

  const isDisabled = disabled || loading;

  const handleClick = (event) => {
    if (isDisabled || loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const buttonContent = (
    <>
      {loading && (
        <LoadingSpinner 
          size={size === 'xs' || size === 'sm' ? 'sm' : 'md'} 
          className="mr-2" 
        />
      )}
      {!loading && leftIcon && (
        <span className="mr-2 flex-shrink-0">
          {leftIcon}
        </span>
      )}
      <span className={loading ? 'opacity-0' : ''}>
        {children}
      </span>
      {!loading && rightIcon && (
        <span className="ml-2 flex-shrink-0">
          {rightIcon}
        </span>
      )}
    </>
  );

  return (
    <motion.button
      ref={ref}
      type={type}
      className={classes}
      disabled={isDisabled}
      onClick={handleClick}
      whileTap={!isDisabled ? { scale: 0.98 } : {}}
      whileHover={!isDisabled ? { scale: 1.02 } : {}}
      transition={{ duration: 0.1 }}
      {...props}
    >
      {buttonContent}
    </motion.button>
  );
});

Button.displayName = 'Button';

// Button group component for related actions
export const ButtonGroup = ({ children, className }) => (
  <div className={clsx('inline-flex rounded-lg shadow-sm', className)}>
    {children}
  </div>
);

// Icon-only button variant
export const IconButton = forwardRef(({ 
  icon, 
  'aria-label': ariaLabel, 
  size = 'md',
  variant = 'ghost',
  className,
  ...props 
}, ref) => {
  const iconSizes = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8', 
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      className={clsx('!p-2', iconSizes[size], className)}
      aria-label={ariaLabel}
      {...props}
    >
      {icon}
    </Button>
  );
});

IconButton.displayName = 'IconButton';

export default Button;
