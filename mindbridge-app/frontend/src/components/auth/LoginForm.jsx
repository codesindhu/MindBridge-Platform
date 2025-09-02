import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EyeIcon, EyeSlashIcon, EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

import { useAuthStore } from '@/store/authStore';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const LoginForm = ({ onSuccess, className }) => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data) => {
    try {
      clearErrors();
      
      const result = await login({
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      });

      if (result.success) {
        toast.success('Welcome back! 👋');
        
        if (onSuccess) {
          onSuccess(result.user);
        } else {
          navigate('/dashboard', { replace: true });
        }
      } else {
        // Handle specific error cases
        if (result.error?.code === 'INVALID_CREDENTIALS') {
          setError('email', { message: 'Invalid email or password' });
          setError('password', { message: ' ' });
        } else if (result.error?.code === 'ACCOUNT_SUSPENDED') {
          setError('email', { message: 'Account suspended. Contact support.' });
        } else {
          toast.error(result.error?.message || 'Login failed. Please try again.');
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Network error. Please check your connection.');
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={className}
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome Back
        </h2>
        <p className="text-gray-600">
          Sign in to continue your mental wellness journey
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Email Field */}
        <div>
          <Input
            label="Email Address"
            type="email"
            placeholder="Enter your email"
            leftIcon={<EnvelopeIcon className="w-5 h-5" />}
            error={errors.email?.message}
            disabled={isLoading || isSubmitting}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid email address',
              },
            })}
          />
        </div>

        {/* Password Field */}
        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            leftIcon={<LockClosedIcon className="w-5 h-5" />}
            rightElement={
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors duration-200"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            }
            error={errors.password?.message}
            disabled={isLoading || isSubmitting}
            {...register('password', {
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters',
              },
            })}
          />
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <label className="flex items-center">
            <input
              type="checkbox"
              className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500 focus:ring-offset-0"
              {...register('rememberMe')}
              disabled={isLoading || isSubmitting}
            />
            <span className="ml-2 text-sm text-gray-600">
              Remember me
            </span>
          </label>

          <Link
            to="/forgot-password"
            className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
          >
            Forgot your password?
          </Link>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading || isSubmitting}
          disabled={isLoading || isSubmitting}
        >
          {isLoading || isSubmitting ? 'Signing In...' : 'Sign In'}
        </Button>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">
              Don't have an account?
            </span>
          </div>
        </div>

        {/* Sign Up Link */}
        <div className="text-center">
          <Link
            to="/register"
            className="text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
          >
            Create your free account →
          </Link>
        </div>
      </form>

      {/* Crisis Support Notice */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-xl"
      >
        <div className="text-center">
          <p className="text-sm text-blue-800 mb-2">
            <strong>In crisis?</strong> You don't need an account to get help.
          </p>
          <Link
            to="/crisis"
            className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors duration-200"
          >
            Get immediate support →
          </Link>
        </div>
      </motion.div>

      {/* Security Notice */}
      <div className="mt-6 text-center">
        <p className="text-xs text-gray-500">
          Your privacy and security are our top priority. All data is encrypted 
          and we never share your personal information.
        </p>
      </div>
    </motion.div>
  );
};

export default LoginForm;
