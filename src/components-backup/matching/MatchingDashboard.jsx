import React, { useState, useEffect } from 'react'
import { 
  Users, 
  MapPin, 
  DollarSign, 
  Star, 
  TrendingUp,
  Eye,
  MessageCircle,
  Heart,
  X,
  RefreshCw,
  Filter,
  Zap,
  Target,
  Award
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import matchingService from '../../services/matchingService'
import './Matching.css'

const MatchingDashboard = () => {
  const { user, userProfile } = useAuth()
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [filters, setFilters] = useState({
    location: 'all',
    budget: 'all',
    rating: 'all'
  })

  useEffect(() => {
    if (user && userProfile) {
      loadMatches()
    }
  }, [user, userProfile])

  const loadMatches = async () => {
    try {
      setLoading(true)
      const result = await matchingService.findMatches(user.id, userProfile.role)
      
      if (result.success) {
        setMatches(result.matches)
      } else {
        console.error('Failed to load matches:', result.error)
      }
    } catch (error) {
      console.error('Load matches error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMatchAction = async (matchId, action) => {
    try {
      await matchingService.recordMatchInteraction(user.id, matchId, action)
      
      if (action === 'contact') {
        // Open contact modal or redirect to messaging
        alert('Contact feature coming soon!')
      } else if (action === 'like') {
        // Add to favorites
        setMatches(prev => prev.map(match => 
          match.id === matchId 
            ? { ...match, isLiked: true }
            : match
        ))
      } else if (action === 'reject') {
        // Remove from list
        setMatches(prev => prev.filter(match => match.id !== matchId))
      }
    } catch (error) {
      console.error('Match action error:', error)
    }
  }

  const getMatchScoreColor = (score) => {
    if (score >= 0.8) return 'excellent'
    if (score >= 0.6) return 'good'
    if (score >= 0.4) return 'fair'
    return 'poor'
  }

  const formatLocation = (location) => {
    if (!location) return 'Location not specified'
    return `${location.city}, ${location.state}`
  }

  const renderMatchCard = (match) => (
    <div key={match.id} className="match-card">
      <div className="match-header">
        <div className="match-avatar">
          {match.full_name?.charAt(0) || match.business_name?.charAt(0) || '?'}
        </div>
        <div className="match-info">
          <h3>{match.business_name || match.full_name}</h3>
          <div className="match-meta">
            <MapPin size={14} />
            <span>{formatLocation(match.location)}</span>
          </div>
        </div>
        <div className={`match-score ${getMatchScoreColor(match.matchScore)}`}>
          {Math.round(match.matchScore * 100)}%
        </div>
      </div>

      <div className="match-details">
        <div className="match-stats">
          {userProfile.role === 'vendor' ? (
            <>
              <div className="stat">
                <Users size={16} />
                <span>{match.vloggers?.[0]?.followers_count || '10K'} followers</span>
              </div>
              <div className="stat">
                <DollarSign size={16} />
                <span>₹{match.vloggers?.[0]?.rate_per_post || '2000'}/post</span>
              </div>
              <div className="stat">
                <Star size={16} />
                <span>{match.vloggers?.[0]?.rating || '4.5'} rating</span>
              </div>
            </>
          ) : (
            <>
              <div className="stat">
                <Star size={16} />
                <span>{match.vendors?.[0]?.rating || '4.5'} rating</span>
              </div>
              <div className="stat">
                <DollarSign size={16} />
                <span>₹{match.vendors?.[0]?.monthly_budget || '10K'} budget</span>
              </div>
              <div className="stat">
                <Award size={16} />
                <span>{match.vendors?.[0]?.food_types?.[0] || 'Multi-cuisine'}</span>
              </div>
            </>
          )}
        </div>

        <div className="match-reasons">
          <h4>Why this match?</h4>
          <div className="reasons-list">
            {match.matchReasons?.slice(0, 3).map((reason, index) => (
              <span key={index} className="reason-tag">
                {reason}
              </span>
            ))}
          </div>
        </div>

        <div className="match-actions">
          <button 
            className="action-btn reject"
            onClick={() => handleMatchAction(match.id, 'reject')}
          >
            <X size={16} />
          </button>
          <button 
            className="action-btn like"
            onClick={() => handleMatchAction(match.id, 'like')}
          >
            <Heart size={16} />
          </button>
          <button 
            className="action-btn contact"
            onClick={() => handleMatchAction(match.id, 'contact')}
          >
            <MessageCircle size={16} />
            Contact
          </button>
          <button 
            className="action-btn view"
            onClick={() => setSelectedMatch(match)}
          >
            <Eye size={16} />
            View Profile
          </button>
        </div>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="matching-dashboard">
        <div className="loading-state">
          <RefreshCw size={32} className="spinning" />
          <p>Finding perfect matches...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="matching-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>🤖 AI-Powered Matching</h1>
          <p>
            {userProfile.role === 'vendor' 
              ? 'Find the perfect vloggers for your restaurant'
              : 'Discover amazing restaurants to collaborate with'
            }
          </p>
        </div>
        <div className="header-actions">
          <button className="refresh-btn" onClick={loadMatches}>
            <RefreshCw size={20} />
            Refresh
          </button>
          <button className="filter-btn">
            <Filter size={20} />
            Filters
          </button>
        </div>
      </div>

      {/* AI Insights */}
      <div className="ai-insights">
        <div className="insight-card">
          <Zap size={24} />
          <div className="insight-content">
            <h3>AI Recommendation</h3>
            <p>
              Based on your profile and preferences, we found {matches.length} highly compatible matches. 
              Focus on matches with 80%+ compatibility for best results.
            </p>
          </div>
        </div>
      </div>

      {/* Match Statistics */}
      <div className="match-stats-grid">
        <div className="stat-card">
          <Target size={24} />
          <div className="stat-content">
            <h3>Total Matches</h3>
            <div className="stat-value">{matches.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <TrendingUp size={24} />
          <div className="stat-content">
            <h3>Avg Match Score</h3>
            <div className="stat-value">
              {matches.length > 0 
                ? Math.round(matches.reduce((sum, m) => sum + m.matchScore, 0) / matches.length * 100)
                : 0
              }%
            </div>
          </div>
        </div>
        <div className="stat-card">
          <Award size={24} />
          <div className="stat-content">
            <h3>Excellent Matches</h3>
            <div className="stat-value">
              {matches.filter(m => m.matchScore >= 0.8).length}
            </div>
          </div>
        </div>
      </div>

      {/* Matches Grid */}
      <div className="matches-section">
        <h2>Your Matches</h2>
        {matches.length === 0 ? (
          <div className="empty-state">
            <Users size={48} />
            <h3>No matches found</h3>
            <p>Try updating your profile or adjusting your preferences</p>
          </div>
        ) : (
          <div className="matches-grid">
            {matches.map(renderMatchCard)}
          </div>
        )}
      </div>

      {/* Match Detail Modal */}
      {selectedMatch && (
        <div className="match-modal-overlay" onClick={() => setSelectedMatch(null)}>
          <div className="match-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedMatch.business_name || selectedMatch.full_name}</h2>
              <button 
                className="close-btn"
                onClick={() => setSelectedMatch(null)}
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="modal-content">
              <div className="profile-section">
                <div className="profile-avatar">
                  {selectedMatch.full_name?.charAt(0) || selectedMatch.business_name?.charAt(0)}
                </div>
                <div className="profile-info">
                  <h3>{selectedMatch.business_name || selectedMatch.full_name}</h3>
                  <p>{selectedMatch.bio || 'No bio available'}</p>
                  <div className="profile-meta">
                    <span><MapPin size={14} /> {formatLocation(selectedMatch.location)}</span>
                    <span><Star size={14} /> {selectedMatch.rating || '4.5'} rating</span>
                  </div>
                </div>
              </div>

              <div className="score-breakdown">
                <h4>Match Score Breakdown</h4>
                <div className="score-bars">
                  {Object.entries(selectedMatch.scoreBreakdown || {}).map(([key, score]) => (
                    <div key={key} className="score-bar">
                      <span className="score-label">{key}</span>
                      <div className="score-progress">
                        <div 
                          className="score-fill"
                          style={{ width: `${score * 100}%` }}
                        ></div>
                      </div>
                      <span className="score-value">{Math.round(score * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button 
                  className="modal-btn contact"
                  onClick={() => handleMatchAction(selectedMatch.id, 'contact')}
                >
                  <MessageCircle size={20} />
                  Start Conversation
                </button>
                <button 
                  className="modal-btn like"
                  onClick={() => handleMatchAction(selectedMatch.id, 'like')}
                >
                  <Heart size={20} />
                  Add to Favorites
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MatchingDashboard
