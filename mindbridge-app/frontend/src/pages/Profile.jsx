import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UserCircleIcon,
  PencilIcon,
  CameraIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  HeartIcon,
  CalendarIcon,
  MapPinIcon,
  EnvelopeIcon,
  PhoneIcon,
  GlobeAltIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';

import { useAuth } from '@/hooks/useAuth';
import { useMoodData } from '@/hooks/useMoodData';
import Button from '@/components/common/Button';
import Input, { Textarea } from '@/components/common/Input';
import Modal from '@/components/common/Modal';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import MoodChart from '@/components/mood/MoodChart';
import AnalyticsCards from '@/components/dashboard/AnalyticsCards';

const Profile = () => {
  const { 
    user, 
    updateProfile, 
    changePassword,
    getDisplayName,
    getUserInitials,
    getAccountStatus
  } = useAuth();
  
  const { analytics, moodEntries } = useMoodData();

  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [profileData, setProfileData] = useState({
    displayName: '',
    bio: '',
    location: '',
    website: '',
    interests: [],
    preferences: {
      visibility: 'public',
      showMoodData: true,
      showStats: true,
    },
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [passwordErrors, setPasswordErrors] = useState({});
  const accountStatus = getAccountStatus();

  // Initialize profile data
  useEffect(() => {
    if (user) {
      setProfileData({
        displayName: user.displayName || user.username || '',
        bio: user.profile?.bio || '',
        location: user.profile?.location || '',
        website: user.profile?.website || '',
        interests: user.interests || [],
        preferences: {
          visibility: user.preferences?.visibility || 'public',
          showMoodData: user.preferences?.showMoodData !== false,
          showStats: user.preferences?.showStats !== false,
        },
      });
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    
    try {
      const result = await updateProfile({
        displayName: profileData.displayName,
        profile: {
          bio: profileData.bio,
          location: profileData.location,
          website: profileData.website,
        },
        interests: profileData.interests,
        preferences: profileData.preferences,
      });

      if (result.success) {
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Profile update error:', error);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordErrors({});

    // Validation
    const errors = {};
    if (!passwordData.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }
    if (!passwordData.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters';
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    try {
      const result = await changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );

      if (result.success) {
        setIsChangingPassword(false);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      }
    } catch (error) {
      console.error('Password change error:', error);
    }
  };

  const handleAvatarUpload = async (file) => {
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB
      toast.error('Image must be smaller than 5MB');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch('/api/auth/avatar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        await updateProfile({ avatar: data.avatarUrl });
        toast.success('Avatar updated successfully!');
      } else {
        throw new Error('Failed to upload avatar');
      }
    } catch (error) {
      toast.error('Failed to upload avatar');
      console.error('Avatar upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const getTrustScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: UserCircleIcon },
    { id: 'mood-data', name: 'Mood Data', icon: HeartIcon },
    { id: 'statistics', name: 'Statistics', icon: ChartBarIcon },
    { id: 'settings', name: 'Settings', icon: PencilIcon },
  ];

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Helmet>
        <title>Profile - {getDisplayName()} | MindBridge</title>
        <meta name="description" content={`${getDisplayName()}'s profile on MindBridge mental health platform`} />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Account Status Alert */}
        {accountStatus && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-lg border ${
              accountStatus.status === 'suspended' || accountStatus.status === 'banned'
                ? 'bg-red-50 border-red-200 text-red-800'
                : accountStatus.status === 'unverified'
                ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            <div className="flex items-center">
              <ExclamationTriangleIcon className="w-5 h-5 mr-2" />
              <div>
                <p className="font-medium">{accountStatus.message}</p>
                <p className="text-sm mt-1">{accountStatus.action}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-8 mb-8"
        >
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
            
            {/* Avatar */}
            <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={getDisplayName()}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-white">
                    {getUserInitials()}
                  </span>
                )}
              </div>
              
              {/* Upload overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer">
                <label className="cursor-pointer">
                  <CameraIcon className="w-8 h-8 text-white" />
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleAvatarUpload(e.target.files[0])}
                  />
                </label>
              </div>
              
              {isUploading && (
                <div className="absolute inset-0 bg-white bg-opacity-75 rounded-full flex items-center justify-center">
                  <LoadingSpinner size="md" />
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start space-x-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">
                  {getDisplayName()}
                </h1>
                
                {/* Trust Score Badge */}
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTrustScoreColor(user.trustScore || 0)}`}>
                  <ShieldCheckIcon className="w-4 h-4 inline mr-1" />
                  Trust Score: {user.trustScore || 0}
                </span>
              </div>
              
              <p className="text-gray-600 mb-4">
                @{user.username} • Member since {format(new Date(user.createdAt), 'MMMM yyyy')}
              </p>
              
              {profileData.bio && (
                <p className="text-gray-700 mb-4 max-w-2xl">
                  {profileData.bio}
                </p>
              )}
              
              {/* Profile Details */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-gray-600">
                {profileData.location && (
                  <div className="flex items-center">
                    <MapPinIcon className="w-4 h-4 mr-1" />
                    {profileData.location}
                  </div>
                )}
                
                {profileData.website && (
                  <div className="flex items-center">
                    <GlobeAltIcon className="w-4 h-4 mr-1" />
                    <a
                      href={profileData.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700"
                    >
                      {profileData.website}
                    </a>
                  </div>
                )}
                
                <div className="flex items-center">
                  <EnvelopeIcon className="w-4 h-4 mr-1" />
                  {user.email}
                </div>
              </div>
              
              {/* Interests */}
              {profileData.interests.length > 0 && (
                <div className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {profileData.interests.map((interest, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <Button
                variant="primary"
                onClick={() => setIsEditing(true)}
                leftIcon={<PencilIcon className="w-4 h-4" />}
              >
                Edit Profile
              </Button>
              
              <Button
                variant="ghost"
                onClick={() => setIsChangingPassword(true)}
              >
                Change Password
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-lg mb-8">
          <nav className="flex space-x-8 p-6">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Recent Activity */}
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">
                      Recent Activity
                    </h3>
                    
                    <div className="space-y-4">
                      {user.recentActivity?.slice(0, 5).map((activity, index) => (
                        <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <div className={`w-2 h-2 rounded-full ${
                            activity.type === 'mood_entry' ? 'bg-green-500' :
                            activity.type === 'chat_session' ? 'bg-blue-500' :
                            'bg-gray-500'
                          }`} />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">
                              {activity.description}
                            </p>
                            <p className="text-xs text-gray-500">
                              {format(new Date(activity.timestamp), 'MMM d, yyyy at h:mm a')}
                            </p>
                          </div>
                        </div>
                      )) || (
                        <p className="text-gray-500 text-center py-4">
                          No recent activity
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Community Impact */}
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">
                      Community Impact
                    </h3>
                    
                    <AnalyticsCards 
                      userStats={{
                        supportSessionsGiven: user.stats?.supportSessionsGiven || 0,
                        peopleHelped: user.stats?.peopleHelped || 0,
                        helpfulVotes: user.stats?.helpfulVotes || 0,
                        averageMood: analytics?.averageMood || 0,
                      }}
                      showTrends={false}
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  
                  {/* Trust Score Breakdown */}
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Trust Score Breakdown
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Base Score</span>
                        <span className="font-medium">50</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Helpful Votes</span>
                        <span className="font-medium text-green-600">+{(user.stats?.helpfulVotes || 0) * 2}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Profile Complete</span>
                        <span className="font-medium text-green-600">+10</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Verified Email</span>
                        <span className="font-medium text-green-600">+5</span>
                      </div>
                      <hr />
                      <div className="flex justify-between items-center font-semibold">
                        <span>Total Trust Score</span>
                        <span className={getTrustScoreColor(user.trustScore || 0).split(' ')[0]}>
                          {user.trustScore || 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Account Security */}
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Account Security
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2" />
                          <span className="text-sm">Email Verified</span>
                        </div>
                        <span className="text-xs text-green-600">Active</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2" />
                          <span className="text-sm">Strong Password</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsChangingPassword(true)}
                        >
                          Change
                        </Button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <XMarkIcon className="w-5 h-5 text-gray-400 mr-2" />
                          <span className="text-sm">Two-Factor Auth</span>
                        </div>
                        <Button variant="ghost" size="sm">
                          Enable
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Mood Data Tab */}
            {activeTab === 'mood-data' && (
              <div className="space-y-8">
                {moodEntries.length > 0 ? (
                  <>
                    <MoodChart timeRange="30d" showTrend={true} />
                    
                    {analytics && (
                      <div className="bg-white rounded-xl shadow-lg p-6">
                        <h3 className="text-xl font-semibold text-gray-900 mb-4">
                          Mood Insights
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-primary-600 mb-2">
                              {analytics.averageMood}
                            </div>
                            <div className="text-sm text-gray-600">Average Mood</div>
                          </div>
                          
                          <div className="text-center">
                            <div className="text-3xl font-bold text-green-600 mb-2">
                              {analytics.currentStreak}
                            </div>
                            <div className="text-sm text-gray-600">Day Streak</div>
                          </div>
                          
                          <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600 mb-2">
                              {analytics.totalEntries}
                            </div>
                            <div className="text-sm text-gray-600">Total Entries</div>
                          </div>
                        </div>
                        
                        {analytics.topEmotions.length > 0 && (
                          <div className="mt-6">
                            <h4 className="font-medium text-gray-900 mb-3">Most Common Emotions</h4>
                            <div className="flex flex-wrap gap-2">
                              {analytics.topEmotions.map((emotion, index) => (
                                <span
                                  key={index}
                                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                                >
                                  {emotion.emotion} ({emotion.count})
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                    <HeartIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      No Mood Data Yet
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Start tracking your mood to see insights and trends over time.
                    </p>
                    <Button
                      variant="primary"
                      onClick={() => window.location.href = '/mood'}
                    >
                      Start Tracking Mood
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Statistics Tab */}
            {activeTab === 'statistics' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <AnalyticsCards 
                  userStats={user.stats || {}}
                  showTrends={true}
                />
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">
                  Profile Settings
                </h3>
                
                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="Display Name"
                      value={profileData.displayName}
                      onChange={(e) => setProfileData(prev => ({
                        ...prev,
                        displayName: e.target.value
                      }))}
                      placeholder="Your display name"
                    />
                    
                    <Input
                      label="Location"
                      value={profileData.location}
                      onChange={(e) => setProfileData(prev => ({
                        ...prev,
                        location: e.target.value
                      }))}
                      placeholder="City, Country"
                    />
                  </div>
                  
                  <Input
                    label="Website"
                    value={profileData.website}
                    onChange={(e) => setProfileData(prev => ({
                      ...prev,
                      website: e.target.value
                    }))}
                    placeholder="https://your-website.com"
                  />
                  
                  <Textarea
                    label="Bio"
                    value={profileData.bio}
                    onChange={(e) => setProfileData(prev => ({
                      ...prev,
                      bio: e.target.value
                    }))}
                    placeholder="Tell us about yourself..."
                    rows={4}
                    maxLength={500}
                  />
                  
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Privacy Settings</h4>
                    
                    <div className="space-y-3">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={profileData.preferences.showMoodData}
                          onChange={(e) => setProfileData(prev => ({
                            ...prev,
                            preferences: {
                              ...prev.preferences,
                              showMoodData: e.target.checked
                            }
                          }))}
                          className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">
                          Show mood data in profile
                        </span>
                      </label>
                      
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={profileData.preferences.showStats}
                          onChange={(e) => setProfileData(prev => ({
                            ...prev,
                            preferences: {
                              ...prev.preferences,
                              showStats: e.target.checked
                            }
                          }))}
                          className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">
                          Show community statistics
                        </span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button type="submit" variant="primary">
                      Save Changes
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Edit Profile Modal */}
        <Modal
          isOpen={isEditing}
          onClose={() => setIsEditing(false)}
          title="Edit Profile"
          size="lg"
        >
          <form onSubmit={handleProfileUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Display Name"
                value={profileData.displayName}
                onChange={(e) => setProfileData(prev => ({
                  ...prev,
                  displayName: e.target.value
                }))}
                required
              />
              
              <Input
                label="Location"
                value={profileData.location}
                onChange={(e) => setProfileData(prev => ({
                  ...prev,
                  location: e.target.value
                }))}
                placeholder="City, Country"
              />
            </div>
            
            <Input
              label="Website"
              type="url"
              value={profileData.website}
              onChange={(e) => setProfileData(prev => ({
                ...prev,
                website: e.target.value
              }))}
              placeholder="https://your-website.com"
            />
            
            <Textarea
              label="Bio"
              value={profileData.bio}
              onChange={(e) => setProfileData(prev => ({
                ...prev,
                bio: e.target.value
              }))}
              placeholder="Tell us about yourself..."
              rows={4}
              maxLength={500}
            />
            
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>

        {/* Change Password Modal */}
        <Modal
          isOpen={isChangingPassword}
          onClose={() => {
            setIsChangingPassword(false);
            setPasswordData({
              currentPassword: '',
              newPassword: '',
              confirmPassword: '',
            });
            setPasswordErrors({});
          }}
          title="Change Password"
          size="md"
        >
          <form onSubmit={handlePasswordChange} className="space-y-6">
            <Input
              label="Current Password"
              type="password"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData(prev => ({
                ...prev,
                currentPassword: e.target.value
              }))}
              error={passwordErrors.currentPassword}
              required
            />
            
            <Input
              label="New Password"
              type="password"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData(prev => ({
                ...prev,
                newPassword: e.target.value
              }))}
              error={passwordErrors.newPassword}
              helperText="Must be at least 8 characters long"
              required
            />
            
            <Input
              label="Confirm New Password"
              type="password"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData(prev => ({
                ...prev,
                confirmPassword: e.target.value
              }))}
              error={passwordErrors.confirmPassword}
              required
            />
            
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setIsChangingPassword(false);
                  setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: '',
                  });
                  setPasswordErrors({});
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Update Password
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};

export default Profile;
