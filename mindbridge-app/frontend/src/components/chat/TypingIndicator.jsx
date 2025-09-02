import { motion } from 'framer-motion';
import clsx from 'clsx';

const TypingIndicator = ({ users = [], className }) => {
  if (!users || users.length === 0) return null;

  const getUsernames = () => {
    if (users.length === 1) {
      return `${users[0].username} is typing`;
    } else if (users.length === 2) {
      return `${users[0].username} and ${users[1].username} are typing`;
    } else {
      return `${users[0].username} and ${users.length - 1} others are typing`;
    }
  };

  const TypingDots = () => (
    <div className="flex space-x-1 items-center">
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className="w-2 h-2 bg-gray-400 rounded-full"
          animate={{
            y: ['0%', '-50%', '0%'],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: index * 0.2,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className={clsx('flex justify-start', className)}
    >
      <div className="flex items-end space-x-2 max-w-xs sm:max-w-md">
        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
          <div className="w-4 h-4 bg-gray-400 rounded-full animate-pulse" />
        </div>

        {/* Typing Bubble */}
        <div className="bg-gray-200 px-4 py-2 rounded-2xl rounded-bl-md">
          <div className="flex items-center space-x-3">
            <TypingDots />
          </div>
        </div>
      </div>
      
      {/* Typing Text */}
      <div className="ml-3 self-end pb-2">
        <p className="text-xs text-gray-500 italic">
          {getUsernames()}...
        </p>
      </div>
    </motion.div>
  );
};

export default TypingIndicator;
