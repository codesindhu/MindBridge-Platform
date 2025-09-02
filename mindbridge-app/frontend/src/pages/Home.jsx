import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { 
  HeartIcon,
  ChatBubbleLeftRightIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  ClockIcon,
  SparklesIcon,
  ArrowRightIcon,
  PlayIcon
} from '@heroicons/react/24/outline';
import { 
  HeartIcon as HeartSolidIcon,
  StarIcon,
  CheckCircleIcon 
} from '@heroicons/react/24/solid';

import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/contexts/ThemeContext';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const Home = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    totalUsers: '50,000+',
    sessionsCompleted: '100,000+',
    averageRating: '4.8',
    responseTime: '< 30 sec'
  });

  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  useEffect(() => {
    // Redirect authenticated users to dashboard
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const features = [
    {
      icon: ChatBubbleLeftRightIcon,
      title: 'Anonymous Peer Support',
      description: 'Connect with understanding peers who share similar experiences in a safe, judgment-free environment.',
      gradient: 'from-blue-500 to-purple-600'
    },
    {
      icon: HeartIcon,
      title: 'Mood Tracking',
      description: 'Track your emotional wellness with our intelligent mood monitoring system and gain insights into your patterns.',
      gradient: 'from-pink-500 to-red-500'
    },
    {
      icon: ShieldCheckIcon,
      title: 'Crisis Detection',
      description: 'AI-powered crisis detection ensures immediate professional support is available when you need it most.',
      gradient: 'from-green-500 to-teal-500'
    },
    {
      icon: ChartBarIcon,
      title: 'Progress Analytics',
      description: 'Visualize your mental health journey with comprehensive analytics and personalized insights.',
      gradient: 'from-yellow-500 to-orange-500'
    },
    {
      icon: UserGroupIcon,
      title: 'Community Support',
      description: 'Join a supportive community of peers, moderators, and mental health professionals.',
      gradient: 'from-indigo-500 to-blue-500'
    },
    {
      icon: ClockIcon,
      title: '24/7 Availability',
      description: 'Support is available around the clock, ensuring help is there whenever you need it.',
      gradient: 'from-purple-500 to-pink-500'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah M.',
      role: 'Community Member',
      content: 'MindBridge helped me through my darkest moments. The peer support is genuine and the anonymity made me feel safe to open up.',
      rating: 5,
      avatar: '👩‍💼'
    },
    {
      name: 'Alex K.',
      role: 'Peer Supporter',
      content: 'Being able to help others while managing my own mental health has been incredibly rewarding. The platform makes it easy to connect.',
      rating: 5,
      avatar: '👨‍💻'
    },
    {
      name: 'Jamie L.',
      role: 'Community Member',
      content: 'The mood tracking feature helped me identify patterns I never noticed. Combined with peer support, it\'s been life-changing.',
      rating: 5,
      avatar: '👩‍🎨'
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>MindBridge - Anonymous Peer-to-Peer Mental Health Support</title>
        <meta name="description" content="Connect with understanding peers, track your mental wellness, and find support in a safe, anonymous community. Professional crisis support available 24/7." />
        <meta name="keywords" content="mental health, peer support, anonymous chat, crisis support, mood tracking, wellness, community" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-32">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-600/10 to-secondary-600/10 dark:from-primary-400/10 dark:to-secondary-400/10" />
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              
              {/* Hero Content */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center lg:text-left"
              >
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                  Find{' '}
                  <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                    Understanding
                  </span>
                  <br />
                  in Connection
                </h1>
                
                <p className="mt-6 text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
                  Anonymous peer-to-peer mental health support with AI-powered crisis detection. 
                  Connect safely, track your wellness, and find hope in community.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link to="/register">
                    <Button 
                      size="xl" 
                      className="w-full sm:w-auto"
                      rightIcon={<ArrowRightIcon className="w-5 h-5" />}
                    >
                      Get Started Free
                    </Button>
                  </Link>
                  
                  <Button 
                    variant="ghost" 
                    size="xl"
                    className="w-full sm:w-auto"
                    onClick={() => setIsVideoModalOpen(true)}
                    leftIcon={<PlayIcon className="w-5 h-5" />}
                  >
                    Watch Demo
                  </Button>
                </div>

                {/* Trust Indicators */}
                <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6">
                  {Object.entries(stats).map(([key, value], index) => (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                      className="text-center"
                    >
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {value}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Hero Visual */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <div className="relative w-full h-96 lg:h-[500px] bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-3xl overflow-hidden shadow-2xl">
                  
                  {/* Floating Cards */}
                  <motion.div
                    animate={{ y: [-10, 10, -10] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-8 right-8 w-48 p-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                        <HeartSolidIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-white">Mood: Great</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Feeling supported</div>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    animate={{ y: [10, -10, 10] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute bottom-8 left-8 w-52 p-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-lg"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                        <span className="text-sm">👥</span>
                      </div>
                      <div className="flex-1">
                        <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Anonymous Peer</div>
                        <div className="text-sm text-gray-900 dark:text-white">
                          "You're not alone in this journey..."
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Central Visual */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      className="w-32 h-32 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow-2xl"
                    >
                      <SparklesIcon className="w-16 h-16 text-white" />
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Everything You Need for Mental Wellness
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Our platform combines peer support, professional oversight, and intelligent technology 
                to create a comprehensive mental health support system.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="group"
                >
                  <div className="h-full p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600">
                    
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                      {feature.title}
                    </h3>
                    
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                How MindBridge Works
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300">
                Getting support is simple, safe, and anonymous
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
              {[
                {
                  step: '01',
                  title: 'Sign Up Anonymously',
                  description: 'Create your account with just a username and email. No real names required.',
                  icon: UserGroupIcon
                },
                {
                  step: '02', 
                  title: 'Get Matched',
                  description: 'Our intelligent matching system connects you with peers who understand your experience.',
                  icon: HeartIcon
                },
                {
                  step: '03',
                  title: 'Find Support',
                  description: 'Chat safely with peer supporters, track your mood, and access professional help when needed.',
                  icon: ChatBubbleLeftRightIcon
                }
              ].map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  className="text-center"
                >
                  <div className="relative mb-8">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                      <item.icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center text-sm font-bold text-primary-600 dark:text-primary-400 border-2 border-primary-200 dark:border-primary-800">
                      {item.step}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                    {item.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/10 dark:to-secondary-900/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Real Stories from Our Community
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300">
                See how MindBridge has helped others in their mental health journey
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={testimonial.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg"
                >
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <StarIcon key={i} className="w-5 h-5 text-yellow-400" />
                    ))}
                  </div>
                  
                  <blockquote className="text-gray-600 dark:text-gray-300 italic mb-6 leading-relaxed">
                    "{testimonial.content}"
                  </blockquote>
                  
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">{testimonial.avatar}</div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Crisis Support CTA */}
        <section className="py-16 bg-gradient-to-r from-red-600 to-pink-600 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <ShieldCheckIcon className="w-16 h-16 mx-auto mb-6" />
              <h2 className="text-3xl font-bold mb-4">
                In Crisis? Help is Available Now
              </h2>
              <p className="text-xl mb-8 text-red-100">
                Don't wait. Professional crisis support is available 24/7, 
                no account required.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/crisis">
                  <Button variant="secondary" size="xl" className="w-full sm:w-auto">
                    Get Crisis Support
                  </Button>
                </Link>
                <a 
                  href="tel:988" 
                  className="inline-flex items-center justify-center px-6 py-3 border-2 border-white text-white hover:bg-white hover:text-red-600 rounded-lg font-medium transition-colors duration-200"
                >
                  Call 988 (Crisis Lifeline)
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 bg-gray-900 dark:bg-gray-950 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                Ready to Start Your Journey?
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Join thousands who have found support, understanding, and hope through our community.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register">
                  <Button size="xl" className="w-full sm:w-auto">
                    Create Free Account
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="ghost" size="xl" className="w-full sm:w-auto text-white border-white hover:bg-white hover:text-gray-900">
                    Sign In
                  </Button>
                </Link>
              </div>

              <p className="mt-6 text-sm text-gray-400">
                Free forever • No credit card required • Complete anonymity
              </p>
            </motion.div>
          </div>
        </section>

        {/* Video Modal */}
        {isVideoModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full aspect-video">
              <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  MindBridge Platform Demo
                </h3>
                <button
                  onClick={() => setIsVideoModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <span className="sr-only">Close</span>
                  ×
                </button>
              </div>
              <div className="p-4 flex items-center justify-center h-64">
                <p className="text-gray-600 dark:text-gray-300">Demo video would be embedded here</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Home;
