import { Fragment, useEffect, useRef } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import Button from './Button';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  closeOnBackdrop = true,
  showCloseButton = true,
  closeOnEscape = true,
  className,
  contentClassName,
  overlayClassName,
  preventScroll = true,
  initialFocusRef,
  footer,
  headerActions,
  ...props
}) => {
  const cancelButtonRef = useRef(null);

  // Size variants
  const sizes = {
    xs: 'max-w-xs',
    sm: 'max-w-sm', 
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    full: 'max-w-full',
  };

  // Handle escape key
  useEffect(() => {
    if (!closeOnEscape) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose, closeOnEscape]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (!preventScroll) return;

    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, preventScroll]);

  const handleBackdropClick = () => {
    if (closeOnBackdrop) {
      onClose();
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-50"
        initialFocus={initialFocusRef || cancelButtonRef}
        onClose={closeOnBackdrop ? onClose : () => {}}
        {...props}
      >
        {/* Backdrop */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div 
            className={clsx(
              'fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm',
              overlayClassName
            )}
            onClick={handleBackdropClick}
          />
        </Transition.Child>

        {/* Modal Container */}
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel
                className={clsx(
                  'w-full transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all',
                  sizes[size],
                  className
                )}
              >
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 50, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className={clsx('relative', contentClassName)}
                >
                  {/* Header */}
                  {(title || showCloseButton || headerActions) && (
                    <div className="flex items-center justify-between p-6 pb-4">
                      <div className="flex-1">
                        {title && (
                          <Dialog.Title
                            as="h3"
                            className="text-lg font-semibold leading-6 text-gray-900"
                          >
                            {title}
                          </Dialog.Title>
                        )}
                      </div>
                      
                      {/* Header Actions */}
                      {headerActions && (
                        <div className="flex items-center space-x-2 mr-2">
                          {headerActions}
                        </div>
                      )}

                      {/* Close Button */}
                      {showCloseButton && (
                        <button
                          ref={cancelButtonRef}
                          type="button"
                          className="inline-flex items-center justify-center w-8 h-8 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                          onClick={onClose}
                          aria-label="Close modal"
                        >
                          <XMarkIcon className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Content */}
                  <div className={clsx(
                    'px-6',
                    title || showCloseButton || headerActions ? 'pb-6' : 'py-6',
                    footer && 'pb-4'
                  )}>
                    {children}
                  </div>

                  {/* Footer */}
                  {footer && (
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-2xl">
                      {footer}
                    </div>
                  )}
                </motion.div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

// Confirmation Modal Component
export const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to continue?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'primary',
  isLoading = false,
  ...props
}) => {
  const handleConfirm = async () => {
    if (onConfirm) {
      await onConfirm();
    }
  };

  const footer = (
    <div className="flex justify-end space-x-3">
      <Button
        variant="ghost"
        onClick={onClose}
        disabled={isLoading}
      >
        {cancelText}
      </Button>
      <Button
        variant={confirmVariant}
        onClick={handleConfirm}
        loading={isLoading}
      >
        {confirmText}
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={footer}
      {...props}
    >
      <p className="text-gray-600">
        {message}
      </p>
    </Modal>
  );
};

// Alert Modal Component
export const AlertModal = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  buttonText = 'OK',
  ...props
}) => {
  const typeStyles = {
    info: 'text-blue-600',
    success: 'text-green-600', 
    warning: 'text-yellow-600',
    error: 'text-red-600',
  };

  const footer = (
    <div className="flex justify-end">
      <Button
        variant={type === 'error' ? 'danger' : 'primary'}
        onClick={onClose}
      >
        {buttonText}
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={footer}
      {...props}
    >
      <p className={clsx('text-gray-600', typeStyles[type])}>
        {message}
      </p>
    </Modal>
  );
};

// Drawer Modal (slides from side)
export const DrawerModal = ({
  isOpen,
  onClose,
  position = 'right',
  size = 'md',
  children,
  title,
  className,
  ...props
}) => {
  const positions = {
    left: {
      enter: 'transform translate-x-0',
      enterFrom: 'transform -translate-x-full',
      leave: 'transform -translate-x-full',
      leaveFrom: 'transform translate-x-0',
      containerClasses: 'left-0 h-full',
    },
    right: {
      enter: 'transform translate-x-0', 
      enterFrom: 'transform translate-x-full',
      leave: 'transform translate-x-full',
      leaveFrom: 'transform translate-x-0',
      containerClasses: 'right-0 h-full',
    },
    top: {
      enter: 'transform translate-y-0',
      enterFrom: 'transform -translate-y-full', 
      leave: 'transform -translate-y-full',
      leaveFrom: 'transform translate-y-0',
      containerClasses: 'top-0 w-full',
    },
    bottom: {
      enter: 'transform translate-y-0',
      enterFrom: 'transform translate-y-full',
      leave: 'transform translate-y-full', 
      leaveFrom: 'transform translate-y-0',
      containerClasses: 'bottom-0 w-full',
    },
  };

  const drawerSizes = {
    sm: position === 'left' || position === 'right' ? 'w-80' : 'h-80',
    md: position === 'left' || position === 'right' ? 'w-96' : 'h-96',
    lg: position === 'left' || position === 'right' ? 'w-[32rem]' : 'h-[32rem]',
    xl: position === 'left' || position === 'right' ? 'w-[40rem]' : 'h-[40rem]',
    full: position === 'left' || position === 'right' ? 'w-full' : 'h-full',
  };

  const positionConfig = positions[position];

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose} {...props}>
        {/* Backdrop */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200" 
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-50" />
        </Transition.Child>

        {/* Drawer */}
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className={clsx('pointer-events-none fixed', positionConfig.containerClasses)}>
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom={positionConfig.enterFrom}
                enterTo={positionConfig.enter}
                leave="ease-in duration-200"
                leaveFrom={positionConfig.leaveFrom}
                leaveTo={positionConfig.leave}
              >
                <Dialog.Panel
                  className={clsx(
                    'pointer-events-auto relative flex flex-col bg-white shadow-xl',
                    drawerSizes[size],
                    className
                  )}
                >
                  {/* Header */}
                  {title && (
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                      <Dialog.Title className="text-lg font-semibold text-gray-900">
                        {title}
                      </Dialog.Title>
                      <button
                        type="button"
                        className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        onClick={onClose}
                      >
                        <XMarkIcon className="w-6 h-6" />
                      </button>
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 overflow-y-auto p-6">
                    {children}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default Modal;
