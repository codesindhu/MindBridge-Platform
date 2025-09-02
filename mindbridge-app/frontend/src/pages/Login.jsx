import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { 
  EyeIcon, 
  EyeSlashIcon,
  ExclamationTriangleIcon,
  HeartIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/contexts/ThemeContext';
import LoginForm from '@/components/auth/LoginForm';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const Login = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { isDark } = useTheme();
  const location = useLocation();
  
  const [showDemo, setShowDemo] = useState(false);

  // Redirect if already authenticated
  if (isAuthenticated) {
    const from = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={from} replace />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  const demoCredentials = {
    email: 'demo@mindbridge.app',
    password: 'DemoUser2024!'
  };

  return (
    <>
      <Helmet>
        <title>Sign In - MindBridge</title>
        <meta name="description" content="Sign in to your MindBridge account to access peer support, mood tracking, and mental health resources." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 dark:opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23667eea' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="relative min-h-screen flex">
          
          {/* Left Side - Branding */}
          <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 to-secondary-600 relative overflow-hidden">
            
            {/* Background Elements */}
            <div className="absolute inset-0">
              <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-white/5 rounded-full blur-2xl" />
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
                  Welcome back to your
                  <br />
                  <span className="text-blue-200">safe space</span>
                </h1>
                
                <p className="text-xl text-blue-100 leading-relaxed mb-8">
                  Continue your mental wellness journey with anonymous peer support, 
                  mood tracking, and professional crisis assistance.
                </p>
              </motion.div>

              {/* Features List */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="space-y-4"
              >
                {[
                  'Anonymous and secure conversations',
                  'AI-powered crisis detection', 
                  '24/7 peer and professional support',
                  'Personal mood and wellness tracking'
                ].map((feature, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-white/60 rounded-full" />
                    <span className="text-white/90">{feature}</span>
                  </div>
                ))}
              </motion.div>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="mt-12 grid grid-cols-2 gap-8"
              >
                <div>
                  <div className="text-3xl font-bold text-white">50,000+</div>
                  <div className="text-blue-200 text-sm">Supported Members</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">4.8★</div>
                  <div className="text-blue-200 text-sm">Community Rating</div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right Side - Login Form */}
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

              {/* Login Form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="w-full max-w-md mx-auto"
              >
                <LoginForm />
              </motion.div>

              {/* Demo Account */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mt-8 max-w-md mx-auto"
              >
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400">
                      Try Demo Account
                    </span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                    Explore MindBridge with our demo account:
                  </p>
                  
                  {showDemo ? (
                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Email:</span>
                        <span className="text-gray-900 dark:text-white">{demoCredentials.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Password:</span>
                        <span className="text-gray-900 dark:text-white">{demoCredentials.password}</span>
                      </div>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowDemo(true)}
                      className="text-blue-700 dark:text-blue-300"
                    >
                      Show Demo Credentials
                    </Button>
                  )}
                </div>
              </motion.div>

              {/* Additional Links */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="mt-8 text-center space-y-4 max-w-md mx-auto"
              >
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Don't have an account?{' '}
                  <Link 
                    to="/register" 
                    className="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors duration-200"
                  >
                    Sign up for free
                  </Link>
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Link 
                    to="/crisis"
                    className="inline-flex items-center text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors duration-200"
                  >
                    <ExclamationTriangleIcon className="w-4 h-4 mr-2" />
                    Need immediate crisis support?
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            By signing in, you agree to our{' '}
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

export default Login;
