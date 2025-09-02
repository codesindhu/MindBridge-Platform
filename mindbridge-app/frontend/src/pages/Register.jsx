import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { 
  HeartIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  EyeSlashIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/contexts/ThemeContext';
import RegisterForm from '@/components/auth/RegisterForm';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const Register = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { isDark } = useTheme();

  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  const benefits = [
    {
      icon: EyeSlashIcon,
      title: 'Complete Anonymity',
      description: 'Your real identity is never shared. Only you control what information you provide.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Professional Oversight',
      description: 'AI-powered crisis detection with immediate professional intervention when needed.',
    },
    {
      icon: UserGroupIcon,
      title: 'Peer Community',
      description: 'Connect with others who understand your journey and experiences.',
    },
    {
      icon: HeartIcon,
      title: 'Wellness Tracking',
      description: 'Track your mood and mental health journey with intelligent insights.',
    }
  ];

  const securityFeatures = [
    'End-to-end encrypted conversations',
    'No personal information required',
    'HIPAA-compliant data handling',
    'Optional account deletion anytime',
    '24/7 crisis support available'
  ];

  return (
    <>
      <Helmet>
        <title>Create Account - MindBridge</title>
        <meta name="description" content="Join MindBridge's anonymous mental health support community. Free account with peer support, mood tracking, and crisis assistance." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 dark:opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23a855f7' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="relative min-h-screen flex">
          
          {/* Left Side - Registration Form */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center">
            <div className="px-8 sm:px-12 lg:px-16 xl:px-20 py-12">
              
              {/* Back to Home */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-8"
              >
                <Link 
                  to="/"
                  className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
                >
                  <ArrowLeftIcon className="w-4 h-4 mr-2" />
                  Back to home
                </Link>
              </motion.div>

              {/* Mobile Logo */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="lg:hidden flex items-center justify-center mb-8"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                    <HeartIcon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">MindBridge</span>
                </div>
              </motion.div>

              {/* Registration Form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="w-full max-w-md mx-auto"
              >
                <RegisterForm />
              </motion.div>

              {/* Additional Links */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="mt-8 text-center space-y-4 max-w-md mx-auto"
              >
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Already have an account?{' '}
                  <Link 
                    to="/login" 
                    className="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors duration-200"
                  >
                    Sign in here
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right Side - Benefits & Security */}
          <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-secondary-600 to-primary-600 relative overflow-hidden">
            
            {/* Background Elements */}
            <div className="absolute inset-0">
              <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-white/5 rounded-full blur-2xl" />
            </div>

            <div className="relative w-full flex flex-col justify-center px-12 text-white">
              
              {/* Logo */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex items-center space-x-3 mb-8"
              >
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <HeartIcon className="w-8 h-8 text-white" />
                </div>
                <span className="text-2xl font-bold">MindBridge</span>
              </motion.div>

              {/* Main Message */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <h1 className="text-4xl font-bold leading-tight mb-6">
                  Join a community that
                  <br />
                  <span className="text-purple-200">understands you</span>
                </h1>
                
                <p className="text-xl text-purple-100 leading-relaxed mb-8">
                  Create your free, anonymous account and connect with peers who share 
                  your experiences in a safe, supportive environment.
                </p>
              </motion.div>

              {/* Benefits */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="space-y-6 mb-8"
              >
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                      <benefit.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white mb-1">{benefit.title}</h3>
                      <p className="text-purple-100 text-sm leading-relaxed">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </motion.div>

              {/* Security Features */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-6"
              >
                <div className="flex items-center space-x-3 mb-4">
                  <ShieldCheckIcon className="w-6 h-6 text-white" />
                  <h3 className="text-lg font-semibold text-white">Your Security & Privacy</h3>
                </div>
                
                <div className="space-y-3">
                  {securityFeatures.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <CheckCircleIcon className="w-4 h-4 text-green-300 flex-shrink-0" />
                      <span className="text-white/90 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Trust Indicators */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="mt-8 grid grid-cols-2 gap-6"
              >
                <div className="text-center">
                  <div className="text-3xl font-bold text-white mb-1">100%</div>
                  <div className="text-purple-200 text-sm">Anonymous</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-white mb-1">24/7</div>
                  <div className="text-purple-200 text-sm">Support Available</div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            By creating an account, you agree to our{' '}
            <Link to="/terms" className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors duration-200">
              Terms of Service
            </Link>
            {' '}and{' '}
            <Link to="/privacy" className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors duration-200">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Register;
