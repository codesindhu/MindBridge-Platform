import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaceSmileIcon,
  FaceFrownIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  HeartIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import clsx from 'clsx';

import { useMoodStore } from '@/store/moodStore';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/common/Button';
import { Textarea } from '@/components/common/Input';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const MoodTracker = ({ onMoodSubmitted, showHistory = true, className }) => {
  const { user } = useAuthStore();
  const { 
    createMoodEntry, 
    todaysMood, 
    isLoading, 
    fetchTodaysMood 
  } = useMoodStore();

  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedEmotions, setSelectedEmotions] = useState([]);
  const [triggers, setTriggers] = useState([]);
  const [notes, setNotes] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTodaysMood();
  }, [fetchTodaysMood]);

  useEffect(() => {
    if (todaysMood) {
      setSelectedMood(todaysMood.moodScore);
      setSelectedEmotions(todaysMood.emotions || []);
      setTriggers(todaysMood.triggers || []);
      setNotes(todaysMood.notes || '');
    }
  }, [todaysMood]);

  const moodLevels = [
    { value: 1, label: 'Very Poor', color: 'bg-red-500', icon: '😭', description: 'Feeling terrible' },
    { value: 2, label: 'Poor', color: 'bg-red-400', icon: '😢', description: 'Having a hard time' },
    { value: 3, label: 'Not Great', color: 'bg-orange-400', icon: '😟', description: 'Struggling today' },
    { value: 4, label: 'Below Average', color: 'bg-yellow-400', icon: '😕', description: 'Not feeling great' },
    { value: 5, label: 'Okay', color: 'bg-yellow-300', icon: '😐', description: 'Getting by' },
    { value: 6, label: 'Decent', color: 'bg-green-300', icon: '🙂', description: 'Doing alright' },
    { value: 7, label: 'Good', color: 'bg-green-400', icon: '😊', description: 'Feeling positive' },
    { value: 8, label: 'Great', color: 'bg-green-500', icon: '😄', description: 'Having a great day' },
    { value: 9, label: 'Excellent', color: 'bg-blue-500', icon: '😍', description: 'Feeling amazing' },
    { value: 10, label: 'Perfect', color: 'bg-purple-500', icon: '🤩', description: 'Best day ever' },
  ];

  const emotionOptions = [
    { id: 'happy', label: 'Happy', icon: '😊' },
    { id: 'sad', label: 'Sad', icon: '😢' },
    { id: 'anxious', label: 'Anxious', icon: '😰' },
    { id: 'angry', label: 'Angry', icon: '😠' },
    { id: 'excited', label: 'Excited', icon: '🤗' },
    { id: 'calm', label: 'Calm', icon: '😌' },
    { id: 'frustrated', label: 'Frustrated', icon: '😤' },
    { id: 'grateful', label: 'Grateful', icon: '🙏' },
    { id: 'lonely', label: 'Lonely', icon: '😔' },
    { id: 'hopeful', label: 'Hopeful', icon: '🌟' },
    { id: 'overwhelmed', label: 'Overwhelmed', icon: '🤯' },
    { id: 'confused', label: 'Confused', icon: '😕' },
  ];

  const triggerOptions = [
    { id: 'work', label: 'Work/Career' },
    { id: 'relationships', label: 'Relationships' },
    { id: 'family', label: 'Family' },
    { id: 'health', label: 'Health' },
    { id: 'finances', label: 'Finances' },
    { id: 'social_media', label: 'Social Media' },
    { id: 'news', label: 'News' },
    { id: 'weather', label: 'Weather' },
    { id: 'sleep', label: 'Sleep' },
    { id: 'exercise', label: 'Exercise' },
    { id: 'medication', label: 'Medication' },
    { id: 'therapy', label: 'Therapy' },
  ];

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
    if (mood <= 3) {
      // Auto-advance for concerning moods to capture more context
      setTimeout(() => setCurrentStep(2), 500);
    }
  };

  const handleEmotionToggle = (emotion) => {
    setSelectedEmotions(prev => 
      prev.includes(emotion) 
        ? prev.filter(e => e !== emotion)
        : [...prev, emotion]
    );
  };

  const handleTriggerToggle = (trigger) => {
    setTriggers(prev => 
      prev.includes(trigger) 
        ? prev.filter(t => t !== trigger)
        : [...prev, trigger]
    );
  };

  const handleSubmit = async () => {
    if (!selectedMood) {
      toast.error('Please select a mood rating');
      return;
    }

    setIsSubmitting(true);

    try {
      const moodData = {
        moodScore: selectedMood,
        emotions: selectedEmotions,
        triggers,
        notes: notes.trim(),
        date: new Date().toISOString().split('T')[0],
      };

      await createMoodEntry(moodData);
      
      toast.success('Mood tracked successfully! 📊');
      
      if (onMoodSubmitted) {
        onMoodSubmitted(moodData);
      }

      // Reset form if not updating existing entry
      if (!todaysMood) {
        setSelectedMood(null);
        setSelectedEmotions([]);
        setTriggers([]);
        setNotes('');
        setCurrentStep(1);
      }

    } catch (error) {
      console.error('Failed to create mood entry:', error);
      toast.error('Failed to save mood entry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCurrentMoodLevel = () => {
    return moodLevels.find(m => m.value === selectedMood);
  };

  const getMoodColor = (mood) => {
    const level = moodLevels.find(m => m.value === mood);
    return level ? level.color : 'bg-gray-300';
  };

  const StepIndicator = ({ step, isActive, isCompleted }) => (
    <div className={clsx(
      'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200',
      isActive ? 'bg-primary-600 text-white' :
      isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
    )}>
      {step}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className={clsx('bg-white rounded-xl shadow-lg p-6', className)}>
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <HeartIcon className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {todaysMood ? 'Update Today\'s Mood' : 'How are you feeling today?'}
        </h2>
        <p className="text-gray-600">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        <StepIndicator step={1} isActive={currentStep === 1} isCompleted={currentStep > 1} />
        <div className={clsx(
          'w-12 h-0.5 transition-colors duration-200',
          currentStep > 1 ? 'bg-green-500' : 'bg-gray-200'
        )} />
        <StepIndicator step={2} isActive={currentStep === 2} isCompleted={currentStep > 2} />
        <div className={clsx(
          'w-12 h-0.5 transition-colors duration-200',
          currentStep > 2 ? 'bg-green-500' : 'bg-gray-200'
        )} />
        <StepIndicator step={3} isActive={currentStep === 3} isCompleted={false} />
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1: Mood Rating */}
        {currentStep === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">
              Rate your overall mood (1-10)
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
              {moodLevels.map((mood) => (
                <motion.button
                  key={mood.value}
                  onClick={() => handleMoodSelect(mood.value)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={clsx(
                    'p-4 rounded-xl border-2 transition-all duration-200 text-center',
                    selectedMood === mood.value
                      ? 'border-primary-500 shadow-lg'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  <div className={clsx(
                    'w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center text-2xl',
                    mood.color
                  )}>
                    {mood.icon}
                  </div>
                  <div className="text-sm font-medium text-gray-900 mb-1">
                    {mood.value}
                  </div>
                  <div className="text-xs text-gray-600">
                    {mood.label}
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Selected Mood Display */}
            {selectedMood && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-6 p-4 bg-gray-50 rounded-lg"
              >
                <div className="text-lg font-medium text-gray-900 mb-1">
                  Selected: {getCurrentMoodLevel()?.label} ({selectedMood}/10)
                </div>
                <div className="text-sm text-gray-600">
                  {getCurrentMoodLevel()?.description}
                </div>
              </motion.div>
            )}

            {/* Crisis Warning */}
            {selectedMood && selectedMood <= 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg"
              >
                <div className="flex items-center">
                  <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mr-2" />
                  <div>
                    <p className="text-red-800 font-medium">
                      We're concerned about you
                    </p>
                    <p className="text-red-700 text-sm">
                      If you're having thoughts of self-harm, please reach out for help immediately.
                    </p>
                  </div>
                </div>
                <div className="mt-3">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => window.open('/crisis', '_blank')}
                  >
                    Get Crisis Support
                  </Button>
                </div>
              </motion.div>
            )}

            <div className="text-center">
              <Button
                variant="primary"
                onClick={() => setCurrentStep(2)}
                disabled={!selectedMood}
              >
                Continue
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Emotions */}
        {currentStep === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">
              What emotions are you experiencing? (Optional)
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-8">
              {emotionOptions.map((emotion) => (
                <motion.button
                  key={emotion.id}
                  onClick={() => handleEmotionToggle(emotion.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={clsx(
                    'p-3 rounded-lg border transition-all duration-200 text-center',
                    selectedEmotions.includes(emotion.id)
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  )}
                >
                  <div className="text-2xl mb-1">{emotion.icon}</div>
                  <div className="text-sm font-medium">{emotion.label}</div>
                </motion.button>
              ))}
            </div>

            <div className="flex justify-between">
              <Button
                variant="ghost"
                onClick={() => setCurrentStep(1)}
              >
                Back
              </Button>
              <Button
                variant="primary"
                onClick={() => setCurrentStep(3)}
              >
                Continue
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Triggers & Notes */}
        {currentStep === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <div className="space-y-6">
              {/* Triggers */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Any specific triggers today? (Optional)
                </h3>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                  {triggerOptions.map((trigger) => (
                    <button
                      key={trigger.id}
                      onClick={() => handleTriggerToggle(trigger.id)}
                      className={clsx(
                        'p-2 text-sm rounded-lg border transition-all duration-200',
                        triggers.includes(trigger.id)
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      )}
                    >
                      {trigger.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <Textarea
                  label="Additional notes (Optional)"
                  placeholder="How was your day? What happened? Any thoughts you'd like to record..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  maxLength={500}
                  helperText={`${notes.length}/500 characters`}
                />
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <Button
                variant="ghost"
                onClick={() => setCurrentStep(2)}
                disabled={isSubmitting}
              >
                Back
              </Button>
              <Button
                variant="primary"
                onClick={handleSubmit}
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                {todaysMood ? 'Update Mood' : 'Save Mood Entry'}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today's Mood Summary */}
      {todaysMood && showHistory && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900 mb-1">Today's Mood</h4>
              <div className="flex items-center space-x-2">
                <div className={clsx(
                  'w-4 h-4 rounded-full',
                  getMoodColor(todaysMood.moodScore)
                )} />
                <span className="text-sm text-gray-600">
                  {todaysMood.moodScore}/10 - Last updated {format(new Date(todaysMood.updatedAt), 'HH:mm')}
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentStep(1)}
            >
              Edit
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default MoodTracker;
