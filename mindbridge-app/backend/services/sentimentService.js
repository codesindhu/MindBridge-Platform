const { spawn } = require('child_process');
const path = require('path');
const logger = require('../utils/logger');

class SentimentService {
  constructor() {
    this.pythonPath = 'python3';
    this.scriptPath = path.join(__dirname, '../scripts/sentiment.py');
    this.timeout = 10000; // 10 seconds
  }

  /**
   * Analyze sentiment of text with crisis detection
   * @param {string} text - Text to analyze
   * @returns {Promise<Object>} Sentiment analysis result
   */
  async analyzeSentiment(text) {
    return new Promise((resolve, reject) => {
      try {
        if (!text || typeof text !== 'string') {
          return resolve(this.getDefaultSentiment());
        }

        const python = spawn(this.pythonPath, [this.scriptPath, text.trim()]);
        let output = '';
        let errorOutput = '';

        python.stdout.on('data', (data) => {
          output += data.toString();
        });

        python.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        python.on('close', (code) => {
          if (code !== 0) {
            logger.error(`Sentiment analysis process exited with code ${code}: ${errorOutput}`);
            return resolve(this.getDefaultSentiment());
          }

          try {
            const result = JSON.parse(output.trim());
            
            // Validate and enhance result
            const enhancedResult = this.enhanceResult(result, text);
            resolve(enhancedResult);
            
          } catch (parseError) {
            logger.error('JSON parse error in sentiment analysis:', parseError);
            resolve(this.getDefaultSentiment());
          }
        });

        python.on('error', (error) => {
          logger.error('Sentiment analysis process error:', error);
          resolve(this.getDefaultSentiment());
        });

        // Set timeout
        const timeoutId = setTimeout(() => {
          python.kill();
          logger.warn('Sentiment analysis timed out');
          resolve(this.getDefaultSentiment());
        }, this.timeout);

        python.on('close', () => {
          clearTimeout(timeoutId);
        });

      } catch (error) {
        logger.error('Sentiment analysis setup error:', error);
        resolve(this.getDefaultSentiment());
      }
    });
  }

  /**
   * Batch analyze multiple texts
   * @param {string[]} texts - Array of texts to analyze
   * @returns {Promise<Object[]>} Array of sentiment analysis results
   */
  async batchAnalyzeSentiment(texts) {
    if (!Array.isArray(texts) || texts.length === 0) {
      return [];
    }

    const results = [];
    
    // Process in chunks to avoid overwhelming the system
    const chunkSize = 10;
    for (let i = 0; i < texts.length; i += chunkSize) {
      const chunk = texts.slice(i, i + chunkSize);
      const chunkPromises = chunk.map(text => this.analyzeSentiment(text));
      const chunkResults = await Promise.all(chunkPromises);
      results.push(...chunkResults);
    }

    return results;
  }

  /**
   * Enhance sentiment analysis result with additional processing
   * @param {Object} result - Raw sentiment result
   * @param {string} originalText - Original text
   * @returns {Object} Enhanced result
   */
  enhanceResult(result, originalText) {
    // Validate required fields
    const enhanced = {
      polarity: this.validateNumber(result.polarity, -1, 1, 0),
      label: this.validateLabel(result.label),
      confidence: this.validateNumber(result.confidence, 0, 1, 0),
      is_crisis: Boolean(result.is_crisis),
      crisis_score: this.validateNumber(result.crisis_score, 0, 1, 0),
      crisis_indicators: Array.isArray(result.crisis_indicators) ? result.crisis_indicators : [],
      word_count: originalText.split(/\s+/).length,
      processed_at: new Date().toISOString()
    };

    // Additional context analysis
    enhanced.context = this.analyzeContext(originalText);
    
    // Risk assessment
    enhanced.risk_level = this.calculateRiskLevel(enhanced);
    
    // Urgency score
    enhanced.urgency_score = this.calculateUrgencyScore(enhanced, originalText);

    return enhanced;
  }

  /**
   * Analyze contextual factors in text
   * @param {string} text - Text to analyze
   * @returns {Object} Context analysis
   */
  analyzeContext(text) {
    const lowerText = text.toLowerCase();
    
    const context = {
      time_indicators: [],
      isolation_indicators: [],
      plan_indicators: [],
      help_seeking: false,
      emotional_intensity: 'low'
    };

    // Time-related urgency
    const timeWords = ['now', 'tonight', 'today', 'soon', 'immediately', 'right now'];
    context.time_indicators = timeWords.filter(word => lowerText.includes(word));

    // Isolation markers
    const isolationWords = ['alone', 'nobody', 'no one', 'isolated', 'abandoned', 'lonely'];
    context.isolation_indicators = isolationWords.filter(word => lowerText.includes(word));

    // Plan/method indicators
    const planWords = ['plan', 'planning', 'decided', 'will', 'going to', 'method'];
    context.plan_indicators = planWords.filter(word => lowerText.includes(word));

    // Help-seeking behavior
    const helpWords = ['help', 'need help', 'please help', 'someone help'];
    context.help_seeking = helpWords.some(phrase => lowerText.includes(phrase));

    // Emotional intensity
    const intensityWords = ['very', 'extremely', 'so', 'really', 'totally', 'completely'];
    const intensityCount = intensityWords.filter(word => lowerText.includes(word)).length;
    
    if (intensityCount >= 3) context.emotional_intensity = 'high';
    else if (intensityCount >= 1) context.emotional_intensity = 'medium';

    return context;
  }

  /**
   * Calculate risk level based on multiple factors
   * @param {Object} sentiment - Sentiment analysis result
   * @returns {string} Risk level
   */
  calculateRiskLevel(sentiment) {
    let riskScore = 0;

    // Crisis indicators
    if (sentiment.is_crisis) riskScore += 4;
    if (sentiment.crisis_score > 0.5) riskScore += 3;
    else if (sentiment.crisis_score > 0.3) riskScore += 2;

    // Negative sentiment
    if (sentiment.polarity < -0.7) riskScore += 3;
    else if (sentiment.polarity < -0.5) riskScore += 2;
    else if (sentiment.polarity < -0.3) riskScore += 1;

    // Context factors
    if (sentiment.context) {
      riskScore += sentiment.context.time_indicators.length;
      riskScore += sentiment.context.isolation_indicators.length;
      riskScore += sentiment.context.plan_indicators.length * 2;
      
      if (sentiment.context.emotional_intensity === 'high') riskScore += 2;
      else if (sentiment.context.emotional_intensity === 'medium') riskScore += 1;
    }

    if (riskScore >= 8) return 'critical';
    if (riskScore >= 5) return 'high';
    if (riskScore >= 3) return 'medium';
    return 'low';
  }

  /**
   * Calculate urgency score for prioritization
   * @param {Object} sentiment - Sentiment analysis result
   * @param {string} text - Original text
   * @returns {number} Urgency score (0-100)
   */
  calculateUrgencyScore(sentiment, text) {
    let urgencyScore = 0;

    // Base score from crisis detection
    urgencyScore += sentiment.crisis_score * 40;

    // Sentiment contribution
    if (sentiment.polarity < -0.5) urgencyScore += 20;
    else if (sentiment.polarity < -0.3) urgencyScore += 10;

    // Time urgency
    if (sentiment.context && sentiment.context.time_indicators.length > 0) {
      urgencyScore += sentiment.context.time_indicators.length * 10;
    }

    // Plan indicators (very urgent)
    if (sentiment.context && sentiment.context.plan_indicators.length > 0) {
      urgencyScore += 20;
    }

    // Help seeking (indicates readiness for intervention)
    if (sentiment.context && sentiment.context.help_seeking) {
      urgencyScore += 15;
    }

    return Math.min(Math.round(urgencyScore), 100);
  }

  /**
   * Get trending sentiment for a user over time
   * @param {string} userId - User ID
   * @param {number} days - Number of days to analyze
   * @returns {Promise<Object>} Sentiment trend analysis
   */
  async getUserSentimentTrend(userId, days = 30) {
    try {
      const Chat = require('../models/Chat');
      const MoodEntry = require('../models/MoodEntry');
      
      const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      // Get recent messages from user
      const chats = await Chat.find({
        'participants.userId': userId,
        'messages.senderId': userId,
        'messages.timestamp': { $gte: fromDate }
      });

      const messages = [];
      chats.forEach(chat => {
        chat.messages.forEach(message => {
          if (message.senderId && message.senderId.toString() === userId && 
              message.timestamp >= fromDate && message.sentiment.score !== 0) {
            messages.push({
              timestamp: message.timestamp,
              sentiment: message.sentiment.score,
              crisis_score: message.sentiment.crisisScore || 0
            });
          }
        });
      });

      // Get mood entries
      const moodEntries = await MoodEntry.find({
        userId,
        createdAt: { $gte: fromDate },
        'aiSentiment.score': { $ne: 0 }
      });

      const moodSentiments = moodEntries.map(entry => ({
        timestamp: entry.createdAt,
        sentiment: entry.aiSentiment.score,
        crisis_score: 0 // Mood entries typically don't have crisis scores
      }));

      // Combine and analyze trends
      const allSentiments = [...messages, ...moodSentiments]
        .sort((a, b) => a.timestamp - b.timestamp);

      if (allSentiments.length === 0) {
        return {
          trend: 'insufficient_data',
          average_sentiment: 0,
          crisis_frequency: 0,
          data_points: 0
        };
      }

      const averageSentiment = allSentiments.reduce((sum, item) => sum + item.sentiment, 0) / allSentiments.length;
      const crisisFrequency = allSentiments.filter(item => item.crisis_score > 0.3).length / allSentiments.length;

      // Calculate trend direction
      const midpoint = Math.floor(allSentiments.length / 2);
      const firstHalf = allSentiments.slice(0, midpoint);
      const secondHalf = allSentiments.slice(midpoint);

      const firstAvg = firstHalf.reduce((sum, item) => sum + item.sentiment, 0) / firstHalf.length;
      const secondAvg = secondHalf.reduce((sum, item) => sum + item.sentiment, 0) / secondHalf.length;

      let trend = 'stable';
      if (secondAvg > firstAvg + 0.2) trend = 'improving';
      else if (secondAvg < firstAvg - 0.2) trend = 'declining';

      return {
        trend,
        average_sentiment: Math.round(averageSentiment * 1000) / 1000,
        crisis_frequency: Math.round(crisisFrequency * 1000) / 1000,
        data_points: allSentiments.length,
        time_range: {
          from: fromDate,
          to: new Date()
        }
      };

    } catch (error) {
      logger.error('Error calculating sentiment trend:', error);
      return {
        trend: 'error',
        average_sentiment: 0,
        crisis_frequency: 0,
        data_points: 0
      };
    }
  }

  /**
   * Validate and constrain numeric values
   */
  validateNumber(value, min, max, defaultValue) {
    if (typeof value !== 'number' || isNaN(value)) return defaultValue;
    return Math.max(min, Math.min(max, value));
  }

  /**
   * Validate sentiment label
   */
  validateLabel(label) {
    const validLabels = ['positive', 'negative', 'neutral'];
    return validLabels.includes(label) ? label : 'neutral';
  }

  /**
   * Get default sentiment when analysis fails
   */
  getDefaultSentiment() {
    return {
      polarity: 0,
      label: 'neutral',
      confidence: 0,
      is_crisis: false,
      crisis_score: 0,
      crisis_indicators: [],
      word_count: 0,
      processed_at: new Date().toISOString(),
      context: {
        time_indicators: [],
        isolation_indicators: [],
        plan_indicators: [],
        help_seeking: false,
        emotional_intensity: 'low'
      },
      risk_level: 'low',
      urgency_score: 0
    };
  }
}

module.exports = new SentimentService();
