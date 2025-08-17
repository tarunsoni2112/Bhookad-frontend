import React from 'react'
import { Star, Users, TrendingUp, Award } from 'lucide-react'

const ReviewStats = ({ stats }) => {
  const { totalReviews, averageRating, ratingDistribution } = stats

  const renderStars = (rating) => (
    <div className="stats-stars">
      {[1, 2, 3, 4, 5].map(star => (
        <Star
          key={star}
          size={20}
          className={star <= rating ? 'star-filled' : 'star-empty'}
          fill={star <= rating ? 'currentColor' : 'none'}
        />
      ))}
    </div>
  )

  const renderRatingBar = (starCount, count) => {
    const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0
    
    return (
      <div className="rating-bar">
        <div className="rating-label">
          <span>{starCount}</span>
          <Star size={12} fill="currentColor" />
        </div>
        <div className="rating-progress">
          <div 
            className="rating-fill"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        <span className="rating-count">{count}</span>
      </div>
    )
  }

  const getRatingCategory = (rating) => {
    if (rating >= 4.5) return { text: 'Excellent', class: 'excellent' }
    if (rating >= 4.0) return { text: 'Very Good', class: 'very-good' }
    if (rating >= 3.5) return { text: 'Good', class: 'good' }
    if (rating >= 3.0) return { text: 'Average', class: 'average' }
    return { text: 'Poor', class: 'poor' }
  }

  const ratingCategory = getRatingCategory(averageRating)

  return (
    <div className="review-stats">
      <div className="stats-header">
        <h3>Customer Reviews</h3>
        <div className="stats-summary">
          <div className="overall-rating">
            <div className="rating-score">
              <span className="score">{averageRating.toFixed(1)}</span>
              {renderStars(Math.round(averageRating))}
            </div>
            <div className="rating-info">
              <span className={`rating-category ${ratingCategory.class}`}>
                {ratingCategory.text}
              </span>
              <span className="review-count">
                Based on {totalReviews} review{totalReviews !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="stats-content">
        {/* Rating Distribution */}
        <div className="rating-distribution">
          <h4>Rating Breakdown</h4>
          <div className="distribution-bars">
            {[5, 4, 3, 2, 1].map(starCount => 
              renderRatingBar(starCount, ratingDistribution[starCount] || 0)
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="quick-stats">
          <div className="stat-item">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{totalReviews}</span>
              <span className="stat-label">Total Reviews</span>
            </div>
          </div>

          <div className="stat-item">
            <div className="stat-icon">
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <span className="stat-value">
                {totalReviews > 0 ? Math.round((ratingDistribution[5] + ratingDistribution[4]) / totalReviews * 100) : 0}%
              </span>
              <span className="stat-label">Positive Reviews</span>
            </div>
          </div>

          <div className="stat-item">
            <div className="stat-icon">
              <Award size={24} />
            </div>
            <div className="stat-content">
              <span className="stat-value">
                {ratingDistribution[5] || 0}
              </span>
              <span className="stat-label">5-Star Reviews</span>
            </div>
          </div>
        </div>

        {/* Review Highlights */}
        {totalReviews > 0 && (
          <div className="review-highlights">
            <h4>Review Highlights</h4>
            <div className="highlights-grid">
              {averageRating >= 4.5 && (
                <div className="highlight-item excellent">
                  <span className="highlight-icon">🌟</span>
                  <span>Highly Rated</span>
                </div>
              )}
              
              {ratingDistribution[5] >= 5 && (
                <div className="highlight-item">
                  <span className="highlight-icon">⭐</span>
                  <span>Customer Favorite</span>
                </div>
              )}
              
              {totalReviews >= 50 && (
                <div className="highlight-item">
                  <span className="highlight-icon">👥</span>
                  <span>Well Reviewed</span>
                </div>
              )}
              
              {Math.round((ratingDistribution[5] + ratingDistribution[4]) / totalReviews * 100) >= 80 && (
                <div className="highlight-item">
                  <span className="highlight-icon">👍</span>
                  <span>Recommended</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ReviewStats
