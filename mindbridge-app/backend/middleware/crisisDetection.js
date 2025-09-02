const { spawn } = require('child_process');
const path = require('path');
const logger = require('../utils/logger');
const CrisisAlert = require('../models/CrisisAlert');
const { CRISIS, MESSAGES } = require('../config/constants');

// Crisis detection middleware for chat messages
const detectCrisis = async (req, res, next) => {
  try {
    const { content, type } = req.body;
    
    // Only analyze text messages
    if (type !== 'text' || !content) {
      return next();
    }

    // Perform sentiment analysis and crisis detection
    const sentimentResult = await analyzeSentimentWithCrisis(content);
    
    // Attach sentiment data to request
    req.sentimentData = sentimentResult;

    // If crisis is detected, create alert and notify moderators
    if (sentimentResult.is_crisis) {
      await handleCrisisDetection(req, sentimentResult);
    }

    next();

  } catch (error) {
    logger.error('Crisis detection middleware error:', error);
    // Don't block the request if crisis detection fails
    req.sentimentData = {
      polarity: 0,
      label: 'neutral',
      is_crisis: false,
      crisis_score: 0
    };
    next();
  }
};

// Advanced sentiment analysis with crisis detection
const analyzeSentimentWithCrisis = (text) => {
  return new Promise((resolve) => {
    try {
      const pythonScript = path.join(__dirname, '../scripts/sentiment.py');
      const python = spawn('python3', [pythonScript, text]);
      
      let output = '';
      let errorOutput = '';

      python.stdout.on('data', (data) => {
        output += data.toString();
      });

      python.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      python.on('close', (code) => {
        if (code !== 0 || errorOutput) {
          logger.error(`Sentiment analysis process error: ${errorOutput}`);
          resolve(getDefaultSentiment());
          return;
        }

        try {
          const result = JSON.parse(output);
          
          // Enhanced crisis detection logic
          const enhancedResult = enhanceCrisisDetection(text, result);
          resolve(enhancedResult);
          
        } catch (parseError) {
          logger.error('JSON parse error in sentiment analysis:', parseError);
          resolve(getDefaultSentiment());
        }
      });

      // Set timeout for sentiment analysis
      setTimeout(() => {
        python.kill();
        resolve(getDefaultSentiment());
      }, 8000); // 8 second timeout

    } catch (error) {
      logger.error('Sentiment analysis setup error:', error);
      resolve(getDefaultSentiment());
    }
  });
};

// Enhanced crisis detection with additional rules
const enhanceCrisisDetection = (text, sentimentResult) => {
  const lowerText = text.toLowerCase();
  
  // Crisis indicators with weights
  const crisisIndicators = {
    // Immediate danger
    'kill myself': 1.0,
    'end my life': 1.0,
    'suicide': 0.9,
    'want to die': 0.9,
    'better off dead': 0.8,
    'not worth living': 0.8,
    
    // Self-harm
    'hurt myself': 0.8,
    'self harm': 0.8,
    'cut myself': 0.8,
    'overdose': 0.9,
    
    // Methods
    'pills': 0.6,
    'rope': 0.6,
    'bridge': 0.5,
    'jump off': 0.7,
    'hang myself': 0.9,
    
    // Emotional states
    'hopeless': 0.5,
    'worthless': 0.4,
    'burden': 0.4,
    'give up': 0.3,
    'cant go on': 0.6,
    "can't take it": 0.5,
    'no point': 0.4,
    'empty inside': 0.4,
    
    // Urgent help requests
    'help me please': 0.3,
    'someone help': 0.3,
    'need help now': 0.5,
    'emergency': 0.6
  };

  let crisisScore = sentimentResult.crisis_score || 0;
  let matchedIndicators = [];

  // Check for crisis keywords
  Object.entries(crisisIndicators).forEach(([keyword, weight]) => {
    if (lowerText.includes(keyword)) {
      crisisScore += weight;
      matchedIndicators.push(keyword);
    }
  });

  // Contextual analysis
  const contextualFactors = analyzeContext(lowerText);
  crisisScore += contextualFactors.score;

  // Severity multipliers
  if (sentimentResult.polarity < -0.8) {
    crisisScore *= 1.3; // Very negative sentiment multiplier
  }

  if (lowerText.includes('right now') || lowerText.includes('tonight') || lowerText.includes('today')) {
    crisisScore *= 1.2; // Immediacy multiplier
  }

  // Normalize crisis score to 0-1 range
  crisisScore = Math.min(crisisScore, 1.0);

  // Determine if this is a crisis
  const isCrisis = crisisScore >= CRISIS.CRISIS_SCORE_THRESHOLD || 
                   (sentimentResult.polarity < CRISIS.SENTIMENT_THRESHOLD && crisisScore > 0.1);

  return {
    ...sentimentResult,
    crisis_score: Math.round(crisisScore * 1000) / 1000,
    is_crisis: isCrisis,
    crisis_indicators: matchedIndicators.slice(0, 5), // Limit to 5 indicators
    severity: determineSeverity(crisisScore),
    confidence: Math.min(crisisScore * 2, 1.0),
    context_factors: contextualFactors.factors
  };
};

// Analyze contextual factors for crisis detection
const analyzeContext = (text) => {
  let score = 0;
  let factors = [];

  // Time-related urgency
  const timeIndicators = ['now', 'tonight', 'today', 'soon', 'later today'];
  timeIndicators.forEach(indicator => {
    if (text.includes(indicator)) {
      score += 0.2;
      factors.push(`time_urgency: ${indicator}`);
    }
  });

  // Isolation indicators
  const isolationWords = ['alone', 'nobody', 'no one', 'isolated', 'abandoned'];
  isolationWords.forEach(word => {
    if (text.includes(word)) {
      score += 0.15;
      factors.push(`isolation: ${word}`);
    }
  });

  // Plan indicators (more serious)
  const planIndicators = ['plan', 'planning', 'decided', 'will', 'going to'];
  planIndicators.forEach(indicator => {
    if (text.includes(indicator)) {
      score += 0.3;
      factors.push(`plan_indicated: ${indicator}`);
    }
  });

  // Previous attempts or thoughts
  if (text.includes('before') || text.includes('tried') || text.includes('attempt')) {
    score += 0.25;
    factors.push('previous_attempts');
  }

  // Goodbye messages
  const goodbyeIndicators = ['goodbye', 'farewell', 'last time', 'final message'];
  goodbyeIndicators.forEach(indicator => {
    if (text.includes(indicator)) {
      score += 0.4;
      factors.push(`goodbye_message: ${indicator}`);
    }
  });

  return { score, factors };
};

// Determine crisis severity level
const determineSeverity = (crisisScore) => {
  if (crisisScore >= 0.8) return 'critical';
  if (crisisScore >= 0.6) return 'high';
  if (crisisScore >= 0.4) return 'medium';
  return 'low';
};

// Handle crisis detection - create alert and notify
const handleCrisisDetection = async (req, sentimentResult) => {
  try {
    const userId = req.user._id;
    const { roomId } = req.params;
    const { content } = req.body;

    // Create crisis alert
    const crisisAlert = new CrisisAlert({
      userId,
      chatId: req.chat?._id,
      roomId,
      messageContent: content,
      sentimentData: sentimentResult,
      severity: sentimentResult.severity,
      status: 'active',
      detectionMethod: 'ai_sentiment',
      metadata: {
        crisisScore: sentimentResult.crisis_score,
        indicators: sentimentResult.crisis_indicators,
        contextFactors: sentimentResult.context_factors
      }
    });

    await crisisAlert.save();

    // Log crisis detection
    logger.warn(`Crisis detected - User: ${userId}, Room: ${roomId}, Severity: ${sentimentResult.severity}`, {
      userId,
      roomId,
      crisisScore: sentimentResult.crisis_score,
      indicators: sentimentResult.crisis_indicators
    });

    // Notify crisis response team (this would integrate with your notification system)
    await notifyCrisisTeam(crisisAlert);

    // Update user stats
    await incrementUserCrisisCount(userId);

    // Attach crisis alert to request for further processing
    req.crisisAlert = crisisAlert;

  } catch (error) {
    logger.error('Error handling crisis detection:', error);
    // Don't throw error to avoid blocking the main request
  }
};

// Notify crisis response team
const notifyCrisisTeam = async (crisisAlert) => {
  try {
    // This would integrate with your notification service
    // For now, we'll just log it
    logger.info(`Crisis team notified for alert: ${crisisAlert._id}`);

    // In production, this might:
    // 1. Send email to crisis response team
    // 2. Send SMS alerts
    // 3. Create high-priority tickets
    // 4. Notify online moderators via WebSocket
    // 5. Integrate with external crisis services

    // Example notification data structure:
    const notificationData = {
      type: 'crisis_alert',
      priority: 'critical',
      alertId: crisisAlert._id,
      userId: crisisAlert.userId,
      severity: crisisAlert.severity,
      timestamp: crisisAlert.createdAt,
      preview: crisisAlert.messageContent.substring(0, 100)
    };

    // Here you would call your notification service
    // await notificationService.sendCrisisAlert(notificationData);

  } catch (error) {
    logger.error('Error notifying crisis team:', error);
  }
};

// Update user crisis-related statistics
const incrementUserCrisisCount = async (userId) => {
  try {
    const User = require('../models/User');
    await User.findByIdAndUpdate(userId, {
      $inc: { 'stats.crisisAlertsTriggered': 1 }
    });
  } catch (error) {
    logger.error('Error updating user crisis count:', error);
  }
};

// Default sentiment response when analysis fails
const getDefaultSentiment = () => ({
  polarity: 0,
  label: 'neutral',
  is_crisis: false,
  crisis_score: 0,
  confidence: 0,
  crisis_indicators: [],
  severity: 'low'
});

// Middleware to check for crisis patterns in user behavior
const behavioralCrisisCheck = async (req, res, next) => {
  try {
    if (!req.user) return next();

    const userId = req.user._id;
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Check recent crisis alerts for this user
    const recentAlerts = await CrisisAlert.countDocuments({
      userId,
      createdAt: { $gte: twentyFourHoursAgo },
      status: { $in: ['active', 'in_progress'] }
    });

    // Flag if multiple crisis alerts in 24 hours
    if (recentAlerts >= 3) {
      logger.warn(`Multiple crisis alerts detected for user ${userId} in 24h: ${recentAlerts}`);
      
      // You might want to:
      // 1. Automatically escalate to human moderator
      // 2. Suggest professional resources
      // 3. Enable additional monitoring
      
      req.highRiskUser = true;
    }

    next();

  } catch (error) {
    logger.error('Behavioral crisis check error:', error);
    next(); // Don't block on error
  }
};

module.exports = {
  detectCrisis,
  analyzeSentimentWithCrisis,
  enhanceCrisisDetection,
  handleCrisisDetection,
  behavioralCrisisCheck
};
