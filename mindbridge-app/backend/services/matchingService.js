const User = require('../models/User');
const Chat = require('../models/Chat');
const SupportSession = require('../models/SupportSession');
const logger = require('../utils/logger');

class MatchingService {
  constructor() {
    this.compatibilityWeights = {
      topics: 0.3,
      trustScore: 0.25,
      age: 0.15,
      experience: 0.15,
      availability: 0.1,
      location: 0.05
    };
  }

  /**
   * Find the best match for a user
   * @param {string} userId - User ID looking for a match
   * @param {Object} preferences - Matching preferences
   * @returns {Promise<Object>} Best match result
   */
  async findBestMatch(userId, preferences = {}) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.isAvailableForMatching()) {
        return { success: false, message: 'User not available for matching' };
      }

      const potentialMatches = await this.findPotentialMatches(userId, preferences);
      
      if (potentialMatches.length === 0) {
        return { 
          success: false, 
          message: 'No compatible matches found at this time',
          suggestions: await this.getMatchingSuggestions(userId)
        };
      }

      // Get the best match
      const bestMatch = potentialMatches[0];

      // Create or find existing chat room
      const chatResult = await this.createMatchedChat(userId, bestMatch.user._id, preferences);

      // Update matching history
      await this.updateMatchingHistory(userId, bestMatch.user._id, bestMatch.compatibility);

      return {
        success: true,
        match: {
          user: {
            id: bestMatch.user._id,
            username: bestMatch.user.username,
            avatar: bestMatch.user.avatar,
            trustScore: bestMatch.user.trustScore,
            reputationLevel: bestMatch.user.reputationLevel,
            commonTopics: this.getCommonTopics(user, bestMatch.user)
          },
          compatibility: bestMatch.compatibility,
          chat: chatResult
        }
      };

    } catch (error) {
      logger.error('Error in findBestMatch:', error);
      return { success: false, message: 'Matching service error' };
    }
  }

  /**
   * Find multiple potential matches for a user
   * @param {string} userId - User ID
   * @param {Object} preferences - Matching preferences
   * @returns {Promise<Array>} Array of potential matches
   */
  async findPotentialMatches(userId, preferences = {}) {
    try {
      const user = await User.findById(userId);
      if (!user) return [];

      // Build query for potential matches
      const query = this.buildMatchQuery(userId, user, preferences);
      
      // Find potential matches
      const candidates = await User.find(query).limit(50);

      // Calculate compatibility scores
      const matchesWithScores = await Promise.all(
        candidates.map(async candidate => ({
          user: candidate,
          compatibility: await this.calculateCompatibility(user, candidate),
          reasons: this.getCompatibilityReasons(user, candidate)
        }))
      );

      // Filter by minimum compatibility and sort
      const minCompatibility = preferences.minCompatibility || user.matching.preferences.minCompatibilityScore || 60;
      
      return matchesWithScores
        .filter(match => match.compatibility >= minCompatibility)
        .sort((a, b) => b.compatibility - a.compatibility)
        .slice(0, preferences.limit || 10);

    } catch (error) {
      logger.error('Error finding potential matches:', error);
      return [];
    }
  }

  /**
   * Calculate compatibility score between two users
   * @param {Object} user1 - First user
   * @param {Object} user2 - Second user
   * @returns {Promise<number>} Compatibility score (0-100)
   */
  async calculateCompatibility(user1, user2) {
    let totalScore = 0;

    // Topic compatibility
    const topicScore = this.calculateTopicCompatibility(user1, user2);
    totalScore += topicScore * this.compatibilityWeights.topics;

    // Trust score compatibility
    const trustScore = this.calculateTrustCompatibility(user1, user2);
    totalScore += trustScore * this.compatibilityWeights.trustScore;

    // Age compatibility
    const ageScore = this.calculateAgeCompatibility(user1, user2);
    totalScore += ageScore * this.compatibilityWeights.age;

    // Experience compatibility
    const experienceScore = this.calculateExperienceCompatibility(user1, user2);
    totalScore += experienceScore * this.compatibilityWeights.experience;

    // Availability compatibility
    const availabilityScore = this.calculateAvailabilityCompatibility(user1, user2);
    totalScore += availabilityScore * this.compatibilityWeights.availability;

    // Location compatibility (if location data available)
    const locationScore = this.calculateLocationCompatibility(user1, user2);
    totalScore += locationScore * this.compatibilityWeights.location;

    // Adjust based on historical matching success
    const historyAdjustment = await this.getHistoryAdjustment(user1._id, user2._id);
    totalScore = totalScore * (1 + historyAdjustment);

    return Math.round(Math.min(totalScore * 100, 100));
  }

  /**
   * Calculate topic-based compatibility
   */
  calculateTopicCompatibility(user1, user2) {
    const topics1 = user1.preferences.topics || [];
    const topics2 = user2.preferences.topics || [];
    
    if (topics1.length === 0 || topics2.length === 0) return 0.5;

    const commonTopics = topics1.filter(topic => topics2.includes(topic));
    const totalUniqueTopics = [...new Set([...topics1, ...topics2])].length;
    
    return commonTopics.length / totalUniqueTopics;
  }

  /**
   * Calculate trust score compatibility
   */
  calculateTrustCompatibility(user1, user2) {
    const diff = Math.abs(user1.trustScore - user2.trustScore);
    
    if (diff <= 10) return 1.0;
    if (diff <= 25) return 0.8;
    if (diff <= 50) return 0.6;
    return 0.3;
  }

  /**
   * Calculate age compatibility
   */
  calculateAgeCompatibility(user1, user2) {
    const age1 = user1.profile?.age;
    const age2 = user2.profile?.age;
    
    if (!age1 || !age2) return 0.5;

    const ageDiff = Math.abs(age1 - age2);
    
    if (ageDiff <= 5) return 1.0;
    if (ageDiff <= 10) return 0.8;
    if (ageDiff <= 20) return 0.6;
    return 0.3;
  }

  /**
   * Calculate experience level compatibility
   */
  calculateExperienceCompatibility(user1, user2) {
    const sessions1 = user1.stats.totalSessions || 0;
    const sessions2 = user2.stats.totalSessions || 0;
    
    const diff = Math.abs(sessions1 - sessions2);
    
    if (diff <= 5) return 1.0;
    if (diff <= 15) return 0.8;
    if (diff <= 30) return 0.6;
    return 0.4;
  }

  /**
   * Calculate availability compatibility
   */
  calculateAvailabilityCompatibility(user1, user2) {
    const avail1 = user1.preferences.availabilityHours;
    const avail2 = user2.preferences.availabilityHours;
    
    if (!avail1 || !avail2) return 0.5;

    // Convert time strings to minutes
    const start1 = this.timeToMinutes(avail1.start);
    const end1 = this.timeToMinutes(avail1.end);
    const start2 = this.timeToMinutes(avail2.start);
    const end2 = this.timeToMinutes(avail2.end);

    // Calculate overlap
    const overlapStart = Math.max(start1, start2);
    const overlapEnd = Math.min(end1, end2);
    const overlap = Math.max(0, overlapEnd - overlapStart);
    
    const totalAvailable = Math.min(end1 - start1, end2 - start2);
    
    return overlap / totalAvailable;
  }

  /**
   * Calculate location compatibility
   */
  calculateLocationCompatibility(user1, user2) {
    const loc1 = user1.profile?.location;
    const loc2 = user2.profile?.location;
    
    if (!loc1 || !loc2) return 0.5;

    if (loc1.country === loc2.country) {
      if (loc1.city === loc2.city) return 1.0;
      return 0.7;
    }
    
    return 0.3;
  }

  /**
   * Build MongoDB query for finding potential matches
   */
  buildMatchQuery(userId, user, preferences) {
    const query = {
      _id: { $ne: userId },
      'matching.isAvailableForMatching': true,
      'preferences.privacy.allowMatching': true,
      status: { $in: ['online', 'away'] },
      'flags.isSuspended': false,
      'flags.isBanned': false,
      trustScore: { $gte: 20 } // Minimum trust score
    };

    // Topic-based filtering
    if (user.preferences.topics && user.preferences.topics.length > 0) {
      query['preferences.topics'] = { $in: user.preferences.topics };
    }

    // Age filtering
    if (user.preferences.matchingCriteria?.ageRange) {
      const { min, max } = user.preferences.matchingCriteria.ageRange;
      query['profile.age'] = { $gte: min, $lte: max };
    }

    // Gender preference filtering
    if (user.preferences.matchingCriteria?.genderPreference && 
        user.preferences.matchingCriteria.genderPreference !== 'any') {
      query['profile.gender'] = user.preferences.matchingCriteria.genderPreference;
    }

    // Exclude users currently matched with this user
    const currentMatches = user.matching.currentMatches
      .filter(match => match.status === 'active')
      .map(match => match.userId);
    
    if (currentMatches.length > 0) {
      query._id.$nin = [...(query._id.$nin || []), ...currentMatches];
    }

    // Exclude recently declined matches (last 24 hours)
    const recentDeclines = user.matching.matchHistory
      .filter(match => 
        match.completedAt > new Date(Date.now() - 24 * 60 * 60 * 1000) &&
        !match.rating || match.rating <= 2
      )
      .map(match => match.userId);
    
    if (recentDeclines.length > 0) {
      query._id.$nin = [...(query._id.$nin || []), ...recentDeclines];
    }

    return query;
  }

  /**
   * Create a matched chat room
   */
  async createMatchedChat(userId1, userId2, preferences = {}) {
    try {
      const roomId = `matched_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const chat = new Chat({
        roomId,
        type: preferences.sessionType || 'peer_to_peer',
        topic: preferences.topic || 'general',
        participants: [
          { userId: userId1, role: 'peer' },
          { userId: userId2, role: 'peer' }
        ],
        settings: {
          maxParticipants: 2,
          allowJoining: false,
          requireModeration: preferences.requireModeration || false
        },
        matching: {
          matchedUsers: [
            { userId: userId1, matchedAt: new Date() },
            { userId: userId2, matchedAt: new Date() }
          ]
        },
        metadata: {
          createdBy: userId1,
          source: 'matching_service'
        }
      });

      await chat.save();

      // Update user matching status
      await Promise.all([
        this.addActiveMatch(userId1, userId2, roomId),
        this.addActiveMatch(userId2, userId1, roomId)
      ]);

      return {
        roomId,
        chatId: chat._id,
        participants: 2,
        topic: chat.topic
      };

    } catch (error) {
      logger.error('Error creating matched chat:', error);
      throw error;
    }
  }

  /**
   * Add active match to user's matching data
   */
  async addActiveMatch(userId, matchedUserId, roomId) {
    const compatibility = await this.calculateCompatibility(
      await User.findById(userId),
      await User.findById(matchedUserId)
    );

    await User.findByIdAndUpdate(userId, {
      $push: {
        'matching.currentMatches': {
          userId: matchedUserId,
          matchedAt: new Date(),
          compatibility,
          status: 'active',
          roomId
        }
      }
    });
  }

  /**
   * Update matching history after session completion
   */
  async updateMatchingHistory(userId1, userId2, compatibility, sessionData = {}) {
    const historyEntry = {
      userId: userId2,
      compatibility,
      completedAt: new Date(),
      ...sessionData
    };

    await User.findByIdAndUpdate(userId1, {
      $push: { 'matching.matchHistory': historyEntry }
    });

    const reverseEntry = {
      userId: userId1,
      compatibility,
      completedAt: new Date(),
      ...sessionData
    };

    await User.findByIdAndUpdate(userId2, {
      $push: { 'matching.matchHistory': reverseEntry }
    });
  }

  /**
   * Get matching suggestions when no immediate matches available
   */
  async getMatchingSuggestions(userId) {
    try {
      const user = await User.findById(userId);
      const suggestions = [];

      // Check if user needs to expand preferences
      if (user.preferences.topics.length <= 1) {
        suggestions.push({
          type: 'expand_topics',
          message: 'Consider adding more topics of interest to find better matches',
          priority: 'medium'
        });
      }

      // Check availability hours
      const availHours = this.timeToMinutes(user.preferences.availabilityHours.end) - 
                        this.timeToMinutes(user.preferences.availabilityHours.start);
      
      if (availHours < 8 * 60) { // Less than 8 hours
        suggestions.push({
          type: 'expand_availability',
          message: 'Expanding your availability hours may help find more matches',
          priority: 'low'
        });
      }

      // Check trust score
      if (user.trustScore < 40) {
        suggestions.push({
          type: 'build_trust',
          message: 'Participating in community activities can improve your trust score and matching',
          priority: 'high'
        });
      }

      // Check age range restrictions
      const ageRange = user.preferences.matchingCriteria?.ageRange;
      if (ageRange && (ageRange.max - ageRange.min) < 20) {
        suggestions.push({
          type: 'expand_age_range',
          message: 'Consider expanding your age range preferences for more matches',
          priority: 'low'
        });
      }

      return suggestions;

    } catch (error) {
      logger.error('Error generating matching suggestions:', error);
      return [];
    }
  }

  /**
   * Get reasons for compatibility score
   */
  getCompatibilityReasons(user1, user2) {
    const reasons = [];

    // Common topics
    const commonTopics = this.getCommonTopics(user1, user2);
    if (commonTopics.length > 0) {
      reasons.push(`Shared interests: ${commonTopics.join(', ')}`);
    }

    // Trust score similarity
    const trustDiff = Math.abs(user1.trustScore - user2.trustScore);
    if (trustDiff <= 10) {
      reasons.push('Similar trust levels');
    }

    // Age compatibility
    if (user1.profile?.age && user2.profile?.age) {
      const ageDiff = Math.abs(user1.profile.age - user2.profile.age);
      if (ageDiff <= 10) {
        reasons.push('Similar age group');
      }
    }

    // Experience level
    const exp1 = user1.stats.totalSessions || 0;
    const exp2 = user2.stats.totalSessions || 0;
    if (Math.abs(exp1 - exp2) <= 10) {
      reasons.push('Similar experience level');
    }

    return reasons;
  }

  /**
   * Get common topics between two users
   */
  getCommonTopics(user1, user2) {
    const topics1 = user1.preferences.topics || [];
    const topics2 = user2.preferences.topics || [];
    return topics1.filter(topic => topics2.includes(topic));
  }

  /**
   * Get historical adjustment factor based on past matches
   */
  async getHistoryAdjustment(userId1, userId2) {
    try {
      const user1 = await User.findById(userId1);
      const pastMatch = user1.matching.matchHistory.find(
        match => match.userId.toString() === userId2.toString()
      );

      if (!pastMatch) return 0;

      // Adjust based on previous rating
      if (pastMatch.rating >= 4) return 0.1; // 10% boost for good past match
      if (pastMatch.rating <= 2) return -0.2; // 20% penalty for poor past match
      return 0;

    } catch (error) {
      logger.error('Error calculating history adjustment:', error);
      return 0;
    }
  }

  /**
   * Convert time string to minutes
   */
  timeToMinutes(timeString) {
    if (!timeString) return 0;
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Get matching statistics for analytics
   */
  async getMatchingStats(days = 30) {
    try {
      const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const stats = await Chat.aggregate([
        {
          $match: {
            type: 'peer_to_peer',
            'metadata.source': 'matching_service',
            createdAt: { $gte: fromDate }
          }
        },
        {
          $group: {
            _id: null,
            totalMatches: { $sum: 1 },
            completedSessions: {
              $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
            },
            averageMessages: { $avg: '$analytics.totalMessages' },
            averageDuration: {
              $avg: {
                $divide: [
                  { $subtract: ['$metadata.closedAt', '$createdAt'] },
                  1000 * 60 // Convert to minutes
                ]
              }
            }
          }
        }
      ]);

      return stats[0] || {
        totalMatches: 0,
        completedSessions: 0,
        averageMessages: 0,
        averageDuration: 0
      };

    } catch (error) {
      logger.error('Error calculating matching stats:', error);
      return null;
    }
  }
}

module.exports = new MatchingService();
