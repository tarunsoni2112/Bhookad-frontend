import React, { useState, useEffect } from 'react'
import { 
  Star, 
  Plus, 
  Filter, 
  ThumbsUp, 
  Calendar,
  Camera,
  MapPin,
  User,
  Edit,
  Trash2,
  Eye,
  TrendingUp
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import reviewService from '../../services/reviewService'
import ReviewForm from './ReviewForm'
import ReviewCard from './ReviewCard'
import ReviewStats from './ReviewStats'
import './Reviews.css'

const ReviewDashboard = ({ vendorId = null, showUserReviews = false }) => {
  const { user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [reviewStats, setReviewStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [selectedReview, setSelectedReview] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  
  const [filters, setFilters] = useState({
    rating: null,
    sortBy: 'newest'
  })

  useEffect(() => {
    loadReviews()
    if (vendorId) {
      loadReviewStats()
    }
  }, [vendorId, showUserReviews, currentPage, filters])

  const loadReviews = async () => {
    try {
      setLoading(true)
      
      let result
      if (showUserReviews) {
        result = await reviewService.getUserReviews()
      } else if (vendorId) {
        result = await reviewService.getVendorReviews(vendorId, {
          page: currentPage,
          limit: 10,
          ...filters
        })
      } else {
        result = await reviewService.getRecentReviews(20)
      }

      if (result.success) {
        setReviews(result.reviews)
        if (result.totalPages) {
          setTotalPages(result.totalPages)
        }
      } else {
        console.error('Failed to load reviews:', result.error)
      }
    } catch (error) {
      console.error('Load reviews error:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadReviewStats = async () => {
    try {
      const result = await reviewService.getVendorReviewStats(vendorId)
      if (result.success) {
        setReviewStats(result.stats)
      }
    } catch (error) {
      console.error('Load review stats error:', error)
    }
  }

  const handleReviewSubmit = async (reviewData) => {
    try {
      const result = await reviewService.createReview({
        ...reviewData,
        vendorId
      })

      if (result.success) {
        setShowReviewForm(false)
        loadReviews()
        if (vendorId) {
          loadReviewStats()
        }
        alert('Review submitted successfully!')
      } else {
        alert(`Failed to submit review: ${result.error}`)
      }
    } catch (error) {
      console.error('Submit review error:', error)
      alert('Failed to submit review')
    }
  }

  const handleReviewUpdate = async (reviewId, updateData) => {
    try {
      const result = await reviewService.updateReview(reviewId, updateData)
      
      if (result.success) {
        loadReviews()
        setSelectedReview(null)
        alert('Review updated successfully!')
      } else {
        alert(`Failed to update review: ${result.error}`)
      }
    } catch (error) {
      console.error('Update review error:', error)
      alert('Failed to update review')
    }
  }

  const handleReviewDelete = async (reviewId) => {
    if (!confirm('Are you sure you want to delete this review?')) {
      return
    }

    try {
      const result = await reviewService.deleteReview(reviewId)
      
      if (result.success) {
        loadReviews()
        if (vendorId) {
          loadReviewStats()
        }
        alert('Review deleted successfully!')
      } else {
        alert(`Failed to delete review: ${result.error}`)
      }
    } catch (error) {
      console.error('Delete review error:', error)
      alert('Failed to delete review')
    }
  }

  const handleMarkHelpful = async (reviewId) => {
    try {
      const result = await reviewService.markReviewHelpful(reviewId)
      
      if (result.success) {
        loadReviews()
      } else {
        alert(`Failed to mark as helpful: ${result.error}`)
      }
    } catch (error) {
      console.error('Mark helpful error:', error)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const renderHeader = () => (
    <div className="reviews-header">
      <div className="header-content">
        <h1>
          {showUserReviews ? '📝 My Reviews' : 
           vendorId ? '⭐ Customer Reviews' : 
           '🌟 Recent Reviews'}
        </h1>
        <p>
          {showUserReviews ? 'Manage your restaurant reviews' :
           vendorId ? 'See what customers are saying' :
           'Latest reviews from our community'}
        </p>
      </div>
      
      {vendorId && user && (
        <button 
          className="add-review-btn"
          onClick={() => setShowReviewForm(true)}
        >
          <Plus size={20} />
          Write Review
        </button>
      )}
    </div>
  )

  const renderFilters = () => (
    <div className="reviews-filters">
      <div className="filter-group">
        <label>Rating:</label>
        <select 
          value={filters.rating || ''} 
          onChange={(e) => handleFilterChange('rating', e.target.value ? parseInt(e.target.value) : null)}
        >
          <option value="">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
      </div>

      <div className="filter-group">
        <label>Sort by:</label>
        <select 
          value={filters.sortBy} 
          onChange={(e) => handleFilterChange('sortBy', e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="highest_rating">Highest Rating</option>
          <option value="lowest_rating">Lowest Rating</option>
          <option value="most_helpful">Most Helpful</option>
        </select>
      </div>
    </div>
  )

  const renderPagination = () => {
    if (totalPages <= 1) return null

    return (
      <div className="reviews-pagination">
        <button 
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(prev => prev - 1)}
        >
          Previous
        </button>
        
        <span>Page {currentPage} of {totalPages}</span>
        
        <button 
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(prev => prev + 1)}
        >
          Next
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="reviews-dashboard">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading reviews...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="reviews-dashboard">
      {renderHeader()}

      {/* Review Stats */}
      {reviewStats && (
        <ReviewStats stats={reviewStats} />
      )}

      {/* Filters */}
      {(vendorId || !showUserReviews) && renderFilters()}

      {/* Reviews List */}
      <div className="reviews-section">
        {reviews.length === 0 ? (
          <div className="empty-reviews">
            <Star size={48} />
            <h3>No reviews yet</h3>
            <p>
              {showUserReviews ? 
                "You haven't written any reviews yet" :
                "Be the first to write a review!"
              }
            </p>
            {vendorId && user && (
              <button 
                className="write-first-review-btn"
                onClick={() => setShowReviewForm(true)}
              >
                Write First Review
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="reviews-grid">
              {reviews.map(review => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  showVendorInfo={showUserReviews || !vendorId}
                  showUserInfo={!showUserReviews}
                  canEdit={showUserReviews || review.user_id === user?.id}
                  onEdit={(reviewData) => handleReviewUpdate(review.id, reviewData)}
                  onDelete={() => handleReviewDelete(review.id)}
                  onMarkHelpful={() => handleMarkHelpful(review.id)}
                />
              ))}
            </div>
            
            {renderPagination()}
          </>
        )}
      </div>

      {/* Review Form Modal */}
      {showReviewForm && (
        <div className="modal-overlay" onClick={() => setShowReviewForm(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <ReviewForm
              onSubmit={handleReviewSubmit}
              onCancel={() => setShowReviewForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default ReviewDashboard
