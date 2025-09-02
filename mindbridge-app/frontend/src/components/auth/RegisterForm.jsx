import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  EyeIcon, 
  EyeSlashIcon, 
  EnvelopeIcon, 
  LockClosedIcon, 
  UserIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

import { useAuthStore } from '@/store/authStore';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const RegisterForm = ({ onSuccess, className }) => {
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setError,
    clearErrors,
  } = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      agreeToTerms: false,
      preferences: {
        topics: [],
      },
    },
  });

  const watchPassword = watch('password');
  const watchUsername = watch('username');

  // Password validation rules
  const passwordValidation = {
    minLength: watchPassword?.length >= 8,
    hasUppercase: /[A-Z]/.test(watchPassword || ''),
    hasLowercase: /[a-z]/.test(watchPassword || ''),
    hasNumber: /\d/.test(watchPassword || ''),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(watchPassword || ''),
  };

  const isPasswordValid = Object.values(passwordValidation).every(Boolean);

  // Username validation
  const isUsernameValid = watchUsername?.length >= 3 && /^[a-zA-Z0-9_-]+$/.test(watchUsername || '');

  const onSubmit = async (data) => {
    try {
      clearErrors();

      // Final validation
      if (!data.agreeToTerms) {
        toast.error('Please accept the terms and conditions');
        return;
      }

      if (data.password !== data.confirmPassword) {
        setError('confirmPassword', { message: 'Passwords do not match' });
        return;
      }

      const result = await registerUser({
        username: data.username.toLowerCase(),
        email: data.email.toLowerCase(),
        password: data.password,
        preferences: data.preferences,
      });

      if (result.success) {
        toast.success('Welcome to MindBridge! 🎉');
        
        if (onSuccess) {
          onSuccess(result.user);
        } else {
          navigate('/dashboard', { replace: true });
        }
      } else {
        // Handle specific error cases
        if (result.error?.field === 'email') {
          setError('email', { message: result.error.message });
        } else if (result.error?.field === 'username') {
          setError('username', { message: result.error.message });
        } else {
          toast.error(result.error?.message || 'Registration failed. Please try again.');
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Network error. Please check your connection.');
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  // Password strength indicator
  const PasswordStrengthIndicator = ({ validation }) => (
    <div className="mt-2 space-y-2">
      <div className="text-xs font-medium text-gray-700">Password requirements:</div>
      <div className="space-y-1">
        {[
          { key: 'minLength', label: 'At least 8 characters' },
          { key: 'hasUppercase', label: 'One uppercase letter' },
          { key: 'hasLowercase', label: 'One lowercase letter' },
          { key: 'hasNumber', label: 'One number' },
          { key: 'hasSpecialChar', label: 'One special character' },
        ].map(({ key, label }) => (
          <div key={key} className="flex items-center text-xs">
            {validation[key] ? (
              <CheckCircleIcon className="w-3 h-3 text-green-500 mr-2" />
            ) : (
              <XCircleIcon className="w-3 h-3 text-gray-300 mr-2" />
            )}
            <span className={validation[key] ? 'text-green-700' : 'text-gray-600'}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const topics = [
    { id: 'anxiety', label: 'Anxiety' },
    { id: 'depression', label: 'Depression' },
    { id: 'stress', label: 'Stress Management' },
    { id: 'relationships', label: 'Relationships' },
    { id: 'work', label: 'Work & Career' },
    { id: 'family', label: 'Family Issues' },
    { id: 'general', label: 'General Support' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={className}
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Join MindBridge
        </h2>
        <p className="text-gray-600">
          Start your mental wellness journey with peer support
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Username Field */}
        <div>
          <Input
            label="Username"
            type="text"
            placeholder="Choose a username"
            leftIcon={<UserIcon className="w-5 h-5" />}
            error={errors.username?.message}
            success={watchUsername && isUsernameValid}
            helperText="3-20 characters, letters, numbers, hyphens, and underscores only"
            disabled={isLoading || isSubmitting}
            {...register('username', {
              required: 'Username is required',
              minLength: {
                value: 3,
                message: 'Username must be at least 3 characters',
              },
              maxLength: {
                value: 20,
                message: 'Username cannot exceed 20 characters',
              },
              pattern: {
                value: /^[a-zA-Z0-9_-]+$/,
                message: 'Username can only contain letters, numbers, hyphens, and underscores',
              },
            })}
          />
        </div>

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
            placeholder="Create a secure password"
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
              validate: () => isPasswordValid || 'Password does not meet requirements',
            })}
          />
          {watchPassword && (
            <PasswordStrengthIndicator validation={passwordValidation} />
          )}
        </div>

        {/* Confirm Password Field */}
        <div>
          <Input
            label="Confirm Password"
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="Confirm your password"
            leftIcon={<LockClosedIcon className="w-5 h-5" />}
            rightElement={
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                className="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors duration-200"
                tabIndex={-1}
              >
                {showConfirmPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            }
            error={errors.confirmPassword?.message}
            disabled={isLoading || isSubmitting}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) =>
                value === watchPassword || 'Passwords do not match',
            })}
          />
        </div>

        {/* Topics of Interest */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Areas of Interest (Optional)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {topics.map((topic) => (
              <label key={topic.id} className="flex items-center">
                <input
                  type="checkbox"
                  value={topic.id}
                  className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500 focus:ring-offset-0"
                  {...register('preferences.topics')}
                  disabled={isLoading || isSubmitting}
                />
                <span className="ml-2 text-sm text-gray-600">
                  {topic.label}
                </span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Help us connect you with peers who share similar experiences
          </p>
        </div>

        {/* Terms and Conditions */}
        <div>
          <label className="flex items-start">
            <input
              type="checkbox"
              className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500 focus:ring-offset-0 mt-0.5"
              {...register('agreeToTerms', {
                required: 'You must accept the terms and conditions',
              })}
              disabled={isLoading || isSubmitting}
            />
            <span className="ml-2 text-sm text-gray-600">
              I agree to the{' '}
              <Link
                to="/terms"
                target="_blank"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link
                to="/privacy"
                target="_blank"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                Privacy Policy
              </Link>
            </span>
          </label>
          {errors.agreeToTerms && (
            <p className="mt-1 text-sm text-red-600">
              {errors.agreeToTerms.message}
            </p>
          )}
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
          {isLoading || isSubmitting ? 'Creating Account...' : 'Create Account'}
        </Button>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">
              Already have an account?
            </span>
          </div>
        </div>

        {/* Sign In Link */}
        <div className="text-center">
          <Link
            to="/login"
            className="text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
          >
            Sign in to your account →
          </Link>
        </div>
      </form>

      {/* Privacy Assurance */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 p-4 bg-green-50 border border-green-200 rounded-xl"
      >
        <div className="text-center">
          <p className="text-sm text-green-800 mb-2">
            <strong>Your privacy matters.</strong> All conversations are anonymous and encrypted.
          </p>
          <p className="text-xs text-green-700">
            We never share personal information and you control your data.
          </p>
        </div>
      </motion.div>

      {/* Crisis Support Notice */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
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
      </div>
    </motion.div>
  );
};

export default RegisterForm;
