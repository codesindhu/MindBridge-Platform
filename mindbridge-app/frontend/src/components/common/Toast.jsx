import { Fragment } from 'react';
import { Transition } from '@headlessui/react';
import { 
  CheckCircleIcon, 
  ExclamationCircleIcon,
  InformationCircleIcon,
  XCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import clsx from 'clsx';

const Toast = ({
  id,
  type = 'info',
  title,
  message,
  isVisible = true,
  onClose,
  autoClose = true,
  duration = 4000,
  position = 'top-right',
  className,
  actionButton,
  ...props
}) => {
  
  const types = {
    success: {
      icon: CheckCircleIcon,
      bgColor: 'bg-green-50 border-green-200',
      iconColor: 'text-green-400',
      titleColor: 'text-green-800',
      messageColor: 'text-green-700',
    },
    error: {
      icon: XCircleIcon,
      bgColor: 'bg-red-50 border-red-200',
      iconColor: 'text-red-400',
      titleColor: 'text-red-800', 
      messageColor: 'text-red-700',
    },
    warning: {
      icon: ExclamationCircleIcon,
      bgColor: 'bg-yellow-50 border-yellow-200',
      iconColor: 'text-yellow-400',
      titleColor: 'text-yellow-800',
      messageColor: 'text-yellow-700',
    },
    info: {
      icon: InformationCircleIcon,
      bgColor: 'bg-blue-50 border-blue-200', 
      iconColor: 'text-blue-400',
      titleColor: 'text-blue-800',
      messageColor: 'text-blue-700',
    },
  };

  const positions = {
    'top-left': 'top-4 left-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2', 
    'bottom-right': 'bottom-4 right-4',
  };

  const config = types[type];
  const IconComponent = config.icon;

  // Auto close functionality
  useEffect(() => {
    if (autoClose && duration && onClose) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [autoClose, duration, onClose]);

  return (
    <Transition
      show={isVisible}
      as={Fragment}
      enter="transform ease-out duration-300 transition"
      enterFrom="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
      enterTo="translate-y-0 opacity-100 sm:translate-x-0"
      leave="transition ease-in duration-100"
      leaveFrom="opacity-100"
      leaveTo="opacity-0"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className={clsx(
          'fixed z-50 max-w-sm w-full pointer-events-auto',
          positions[position],
          className
        )}
        {...props}
      >
        <div className={clsx(
          'rounded-lg border p-4 shadow-lg backdrop-blur-sm',
          config.bgColor
        )}>
          <div className="flex items-start">
            {/* Icon */}
            <div className="flex-shrink-0">
              <IconComponent 
                className={clsx('h-6 w-6', config.iconColor)} 
                aria-hidden="true" 
              />
            </div>

            {/* Content */}
            <div className="ml-3 w-0 flex-1">
              {title && (
                <p className={clsx('text-sm font-medium', config.titleColor)}>
                  {title}
                </p>
              )}
              {message && (
                <p className={clsx(
                  'text-sm',
                  title ? 'mt-1' : '',
                  config.messageColor
                )}>
                  {message}
                </p>
              )}
              
              {/* Action Button */}
              {actionButton && (
                <div className="mt-3">
                  {actionButton}
                </div>
              )}
            </div>

            {/* Close Button */}
            {onClose && (
              <div className="ml-4 flex-shrink-0 flex">
                <button
                  type="button"
                  className={clsx(
                    'inline-flex text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 rounded-lg p-1 transition-colors duration-200'
                  )}
                  onClick={onClose}
                >
                  <span className="sr-only">Close</span>
                  <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Progress bar for auto-close */}
          {autoClose && duration && (
            <motion.div
              className="mt-3 bg-gray-200 rounded-full h-1"
              initial={{ width: '100%' }}
            >
              <motion.div
                className={clsx(
                  'h-1 rounded-full',
                  type === 'success' && 'bg-green-500',
                  type === 'error' && 'bg-red-500',
                  type === 'warning' && 'bg-yellow-500',
                  type === 'info' && 'bg-blue-500'
                )}
                animate={{ width: '0%' }}
                transition={{ duration: duration / 1000, ease: 'linear' }}
              />
            </motion.div>
          )}
        </div>
      </motion.div>
    </Transition>
  );
};

// Toast Container for managing multiple toasts
export const ToastContainer = ({ 
  toasts = [], 
  position = 'top-right',
  className 
}) => {
  const positions = {
    'top-left': 'top-0 left-0',
    'top-center': 'top-0 left-1/2 transform -translate-x-1/2',
    'top-right': 'top-0 right-0',
    'bottom-left': 'bottom-0 left-0',
    'bottom-center': 'bottom-0 left-1/2 transform -translate-x-1/2',
    'bottom-right': 'bottom-0 right-0',
  };

  return (
    <div className={clsx(
      'fixed z-50 p-4 space-y-4',
      positions[position],
      className
    )}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          {...toast}
          position={position}
        />
      ))}
    </div>
  );
};

// Simple toast notification functions
export const showToast = {
  success: (message, options = {}) => ({
    type: 'success',
    message,
    id: Math.random().toString(36).substr(2, 9),
    ...options,
  }),
  
  error: (message, options = {}) => ({
    type: 'error', 
    message,
    id: Math.random().toString(36).substr(2, 9),
    ...options,
  }),
  
  warning: (message, options = {}) => ({
    type: 'warning',
    message,
    id: Math.random().toString(36).substr(2, 9),
    ...options,
  }),
  
  info: (message, options = {}) => ({
    type: 'info',
    message,
    id: Math.random().toString(36).substr(2, 9),
    ...options,
  }),
};

export default Toast;
