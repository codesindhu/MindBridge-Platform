import { motion } from 'framer-motion';
import clsx from 'clsx';

const LoadingSpinner = ({ 
  size = 'md', 
  variant = 'primary',
  className,
  text,
  overlay = false,
  ...props 
}) => {
  
  const sizes = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4', 
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
    '2xl': 'w-16 h-16',
  };

  const variants = {
    primary: 'text-primary-600',
    white: 'text-white',
    gray: 'text-gray-600',
    success: 'text-green-600',
    danger: 'text-red-600',
    warning: 'text-yellow-600',
  };

  const textSizes = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-sm', 
    lg: 'text-base',
    xl: 'text-lg',
    '2xl': 'text-xl',
  };

  const spinnerClasses = clsx(
    'animate-spin',
    sizes[size],
    variants[variant],
    className
  );

  const spinner = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="inline-flex flex-col items-center"
      {...props}
    >
      <svg 
        className={spinnerClasses}
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24"
      >
        <circle 
          className="opacity-25" 
          cx="12" 
          cy="12" 
          r="10" 
          stroke="currentColor" 
          strokeWidth="4"
        />
        <path 
          className="opacity-75" 
          fill="currentColor" 
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      
      {text && (
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={clsx(
            'mt-2 font-medium',
            textSizes[size],
            variants[variant]
          )}
        >
          {text}
        </motion.p>
      )}
    </motion.div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-75 backdrop-blur-sm flex items-center justify-center z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
};

// Dots loading animation
export const LoadingDots = ({ 
  size = 'md',
  variant = 'primary',
  className 
}) => {
  const dotSizes = {
    xs: 'w-1 h-1',
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-3 h-3',
  };

  const variants = {
    primary: 'bg-primary-600',
    white: 'bg-white',
    gray: 'bg-gray-600',
  };

  return (
    <div className={clsx('inline-flex space-x-1', className)}>
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className={clsx(
            'rounded-full',
            dotSizes[size],
            variants[variant]
          )}
          animate={{
            y: ['0%', '-100%', '0%'],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: index * 0.15,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

// Pulse loading animation
export const LoadingPulse = ({ 
  size = 'md',
  variant = 'primary',
  className 
}) => {
  const sizes = {
    xs: 'w-8 h-8',
    sm: 'w-12 h-12',
    md: 'w-16 h-16', 
    lg: 'w-20 h-20',
  };

  const variants = {
    primary: 'bg-primary-200',
    gray: 'bg-gray-200',
  };

  return (
    <div className={clsx('relative inline-flex', className)}>
      <motion.div
        className={clsx(
          'rounded-full',
          sizes[size],
          variants[variant]
        )}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.7, 0.3, 0.7],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
};

// Skeleton loading for content placeholders
export const LoadingSkeleton = ({ 
  width = 'full',
  height = '4',
  className,
  animate = true 
}) => {
  const widths = {
    '1/4': 'w-1/4',
    '1/2': 'w-1/2', 
    '3/4': 'w-3/4',
    'full': 'w-full',
  };

  const heights = {
    '2': 'h-2',
    '3': 'h-3',
    '4': 'h-4',
    '5': 'h-5',
    '6': 'h-6',
    '8': 'h-8',
    '10': 'h-10',
    '12': 'h-12',
  };

  return (
    <div 
      className={clsx(
        'bg-gray-200 rounded',
        widths[width] || `w-${width}`,
        heights[height] || `h-${height}`,
        animate && 'animate-pulse',
        className
      )}
    />
  );
};

// Loading overlay for containers
export const LoadingOverlay = ({ 
  isLoading, 
  children, 
  text = 'Loading...',
  size = 'lg',
  className 
}) => {
  if (!isLoading) {
    return children;
  }

  return (
    <div className={clsx('relative', className)}>
      {children}
      <div className="absolute inset-0 bg-white bg-opacity-75 backdrop-blur-sm flex items-center justify-center z-10">
        <LoadingSpinner size={size} text={text} />
      </div>
    </div>
  );
};

export default LoadingSpinner;
