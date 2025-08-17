import { supabase } from '../lib/supabase'

class MatchingService {
  constructor() {
    this.weights = {
      location: 0.25,      // 25% - Geographic proximity
      audience: 0.20,      // 20% - Audience alignment
      budget: 0.20,        // 20% - Budget compatibility
      content: 0.15,       // 15% - Content style match
      performance: 0.10,   // 10% - Historical performance
      availability: 0.10   // 10% - Current availability
    }
  }

  // Main matching algorithm
  async findMatches(userId, userType, preferences = {}) {
    try {
      console.log('Finding matches for:', userId, userType)

      // Get user profile
      const userProfile = await this.getUserProfile(userId)
      if (!userProfile) {
        throw new Error('User profile not found')
      }

      // Get potential matches
      const candidates = await this.getCandidates(userType === 'vendor' ? 'vlogger' : 'vendor')
      
      // Calculate match scores
      const scoredMatches = await this.calculateMatchScores(userProfile, candidates, userType)
      
      // Sort by score and return top matches
      const topMatches = scoredMatches
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 10)

      return {
        success: true,
        matches: topMatches,
        totalCandidates: candidates.length
      }

    } catch (error) {
      console.error('Matching error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get user profile with enhanced data
  async getUserProfile(userId) {
    try {
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select(`
          *,
          vendors(*),
          vloggers(*)
        `)
        .eq('id', userId)
        .single()

      if (error) throw error

      // Enhance profile with calculated metrics
      const enhancedProfile = {
        ...profile,
        location: this.parseLocation(profile.location),
        budget: this.calculateBudget(profile),
        performance: await this.getPerformanceMetrics(userId),
        contentStyle: this.analyzeContentStyle(profile),
        audienceData: await this.getAudienceData(userId)
      }

      return enhancedProfile
    } catch (error) {
      console.error('Get profile error:', error)
      return null
    }
  }

  // Get potential candidates
  async getCandidates(targetType) {
    try {
      const { data: candidates, error } = await supabase
        .from('user_profiles')
        .select(`
          *,
          vendors(*),
          vloggers(*)
        `)
        .eq('role', targetType)
        .eq('is_active', true)

      if (error) throw error

      // Enhance candidates with metrics
      const enhancedCandidates = await Promise.all(
        candidates.map(async (candidate) => ({
          ...candidate,
          location: this.parseLocation(candidate.location),
          performance: await this.getPerformanceMetrics(candidate.id),
          contentStyle: this.analyzeContentStyle(candidate),
          audienceData: await this.getAudienceData(candidate.id),
          availability: this.checkAvailability(candidate)
        }))
      )

      return enhancedCandidates
    } catch (error) {
      console.error('Get candidates error:', error)
      return []
    }
  }

  // Calculate match scores using AI algorithm
  async calculateMatchScores(userProfile, candidates, userType) {
    return candidates.map(candidate => {
      const scores = {
        location: this.calculateLocationScore(userProfile.location, candidate.location),
        audience: this.calculateAudienceScore(userProfile.audienceData, candidate.audienceData),
        budget: this.calculateBudgetScore(userProfile, candidate, userType),
        content: this.calculateContentScore(userProfile.contentStyle, candidate.contentStyle),
        performance: this.calculatePerformanceScore(candidate.performance),
        availability: this.calculateAvailabilityScore(candidate.availability)
      }

      // Calculate weighted total score
      const matchScore = Object.keys(scores).reduce((total, key) => {
        return total + (scores[key] * this.weights[key])
      }, 0)

      return {
        ...candidate,
        matchScore: Math.round(matchScore * 100) / 100,
        scoreBreakdown: scores,
        matchReasons: this.generateMatchReasons(scores, userType)
      }
    })
  }

  // Location proximity scoring (0-1)
  calculateLocationScore(userLocation, candidateLocation) {
    if (!userLocation || !candidateLocation) return 0.5

    // Simple distance calculation (can be enhanced with real geo-coordinates)
    const userCity = userLocation.city?.toLowerCase()
    const candidateCity = candidateLocation.city?.toLowerCase()

    if (userCity === candidateCity) return 1.0
    if (userLocation.state === candidateLocation.state) return 0.7
    return 0.3
  }

  // Audience alignment scoring (0-1)
  calculateAudienceScore(userAudience, candidateAudience) {
    if (!userAudience || !candidateAudience) return 0.5

    // Compare audience demographics, interests, etc.
    let score = 0.5

    // Age group alignment
    if (userAudience.primaryAgeGroup === candidateAudience.primaryAgeGroup) {
      score += 0.2
    }

    // Interest overlap
    const commonInterests = this.findCommonInterests(
      userAudience.interests || [],
      candidateAudience.interests || []
    )
    score += (commonInterests.length / 10) * 0.3

    return Math.min(score, 1.0)
  }

  // Budget compatibility scoring (0-1)
  calculateBudgetScore(userProfile, candidate, userType) {
    if (userType === 'vendor') {
      // Vendor looking for vlogger
      const vendorBudget = userProfile.budget?.promotionBudget || 5000
      const vloggerRate = candidate.vloggers?.[0]?.rate_per_post || 2000

      if (vendorBudget >= vloggerRate * 1.5) return 1.0
      if (vendorBudget >= vloggerRate) return 0.8
      if (vendorBudget >= vloggerRate * 0.7) return 0.5
      return 0.2
    } else {
      // Vlogger looking for vendor
      const vloggerRate = userProfile.vloggers?.[0]?.rate_per_post || 2000
      const vendorBudget = candidate.budget?.promotionBudget || 5000

      if (vendorBudget >= vloggerRate * 1.5) return 1.0
      if (vendorBudget >= vloggerRate) return 0.8
      if (vendorBudget >= vloggerRate * 0.7) return 0.5
      return 0.2
    }
  }

  // Content style matching (0-1)
  calculateContentScore(userStyle, candidateStyle) {
    if (!userStyle || !candidateStyle) return 0.5

    let score = 0.5

    // Content type alignment
    if (userStyle.primaryType === candidateStyle.primaryType) {
      score += 0.3
    }

    // Style similarity
    const styleOverlap = this.calculateStyleOverlap(userStyle.tags, candidateStyle.tags)
    score += styleOverlap * 0.2

    return Math.min(score, 1.0)
  }

  // Performance scoring (0-1)
  calculatePerformanceScore(performance) {
    if (!performance) return 0.5

    let score = 0.5

    // Engagement rate
    if (performance.avgEngagement > 8) score += 0.2
    else if (performance.avgEngagement > 5) score += 0.1

    // Success rate
    if (performance.successRate > 90) score += 0.2
    else if (performance.successRate > 70) score += 0.1

    // Growth trend
    if (performance.growthTrend > 0) score += 0.1

    return Math.min(score, 1.0)
  }

  // Availability scoring (0-1)
  calculateAvailabilityScore(availability) {
    if (!availability) return 0.5

    if (availability.status === 'available') return 1.0
    if (availability.status === 'busy') return 0.3
    return 0.1
  }

  // Helper methods
  parseLocation(locationString) {
    if (!locationString) return null

    // Parse location string into structured data
    const parts = locationString.split(',').map(part => part.trim())
    return {
      city: parts[0] || '',
      state: parts[1] || '',
      country: parts[2] || 'India'
    }
  }

  calculateBudget(profile) {
    // Calculate budget based on profile data
    if (profile.role === 'vendor') {
      return {
        promotionBudget: profile.vendors?.[0]?.monthly_budget || 10000
      }
    }
    return null
  }

  async getPerformanceMetrics(userId) {
    // Get performance data from database
    // This would include engagement rates, success rates, etc.
    return {
      avgEngagement: Math.random() * 10, // Simulated
      successRate: 70 + Math.random() * 30, // Simulated
      growthTrend: (Math.random() - 0.5) * 20 // Simulated
    }
  }

  analyzeContentStyle(profile) {
    // Analyze content style from profile data
    const foodTypes = profile.vendors?.[0]?.food_types || profile.vloggers?.[0]?.specialties || []
    
    return {
      primaryType: foodTypes[0] || 'general',
      tags: foodTypes,
      style: profile.vloggers?.[0]?.content_style || 'casual'
    }
  }

  async getAudienceData(userId) {
    // Get audience demographics and interests
    return {
      primaryAgeGroup: '18-35', // Simulated
      interests: ['food', 'travel', 'lifestyle'], // Simulated
      location: 'urban' // Simulated
    }
  }

  checkAvailability(candidate) {
    // Check current availability status
    return {
      status: Math.random() > 0.3 ? 'available' : 'busy',
      nextAvailable: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000)
    }
  }

  findCommonInterests(interests1, interests2) {
    return interests1.filter(interest => 
      interests2.some(int => int.toLowerCase() === interest.toLowerCase())
    )
  }

  calculateStyleOverlap(tags1, tags2) {
    if (!tags1 || !tags2) return 0
    const common = this.findCommonInterests(tags1, tags2)
    return common.length / Math.max(tags1.length, tags2.length)
  }

  generateMatchReasons(scores, userType) {
    const reasons = []

    if (scores.location > 0.8) {
      reasons.push('Same city location')
    } else if (scores.location > 0.6) {
      reasons.push('Same state location')
    }

    if (scores.budget > 0.8) {
      reasons.push('Perfect budget match')
    } else if (scores.budget > 0.6) {
      reasons.push('Good budget compatibility')
    }

    if (scores.audience > 0.7) {
      reasons.push('Similar target audience')
    }

    if (scores.content > 0.7) {
      reasons.push('Matching content style')
    }

    if (scores.performance > 0.7) {
      reasons.push('High performance rating')
    }

    if (scores.availability > 0.8) {
      reasons.push('Currently available')
    }

    return reasons.length > 0 ? reasons : ['Good overall compatibility']
  }

  // Save match interaction for learning
  async recordMatchInteraction(userId, matchId, action, feedback = null) {
    try {
      await supabase
        .from('match_interactions')
        .insert([{
          user_id: userId,
          match_id: matchId,
          action: action, // 'view', 'contact', 'collaborate', 'reject'
          feedback: feedback,
          created_at: new Date().toISOString()
        }])

      console.log('Match interaction recorded:', action)
    } catch (error) {
      console.error('Record interaction error:', error)
    }
  }
}

export default new MatchingService()
