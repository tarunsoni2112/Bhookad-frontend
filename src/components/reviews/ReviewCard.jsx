import React, { useState } from 'react'
import { 
  Star, 
  ThumbsUp, 
  Calendar,
  MapPin,
  User,
  Edit,
  Trash2,
  MoreHorizontal,
  Flag,
  Share2,
  Eye
} from 'lucide-react'
import ReviewForm from './ReviewForm'

const ReviewCard = ({ 
  review, 
  showVendorInfo = false, 
  showUserInfo = true,
  canEdit = false,
  onEdit,
  onDelete,
  onMarkHelpful
}) => {
  const [showFullText, setShowFullText] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState(null)

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const renderStars = (rating) => (
    <div className="review-stars">
      {[1, 2, 3, 4, 5].map(star => (
        <Star
          key={star}
          size={16}
          className={star <= rating ? 'star-filled' : 'star-empty'}
          fill={star <= rating ? 'currentColor' : 'none'}
        />
      ))}
    </div>
  )

  const renderPhotos = () => {
    if (!review.photos || review.photos.length === 0) return null

    return (
      <div className="review-photos">
        {review.photos.slice(0, 4).map((photo, index) => (
          <div 
            key={index} 
            className="photo-thumbnail"
            onClick={() => {
              setSelectedPhoto(photo)
              setShowPhotoModal(true)
            }}
          >
            <img src={photo} alt={`Review photo ${index + 1}`} />
            {index === 3 && review.photos.length > 4 && (
              <div className="photo-overlay">
                +{review.photos.length - 4}
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }

  const renderUserInfo = () => {
    if (!showUserInfo || !review.users) return null

    return (
      <div className="review-user">
        <div className="user-avatar">
          <User size={20} />
        </div>
        <div className="user-details">
          <span className="user-name">{review.users.name || 'Anonymous'}</span>
          <span className="user-badge">Verified Customer</span>
        </div>
      </div>
    )
  }

  const renderVendorInfo = () => {
    if (!showVendorInfo || !review.vendors) return null

    return (
      <div className="review-vendor">
        <div className="vendor-info">
          <h4>{review.vendors.business_name}</h4>
          <div className="vendor-location">
            <MapPin size={14} />
            <span>{review.vendors.location_city}</span>
          </div>
        </div>
      </div>
    )
  }

  const renderActionMenu = () => (
    <div className={`action-menu ${showMenu ? 'open' : ''}`}>
      <button 
        className="menu-trigger"
        onClick={() => setShowMenu(!showMenu)}
      >
        <MoreHorizontal size={16} />
      </button>
      
      {showMenu && (
        <div className="menu-dropdown">
          {canEdit && (
            <>
              <button onClick={() => setShowEditForm(true)}>
                <Edit size={14} />
                Edit Review
              </button>
              <button onClick={onDelete} className="danger">
                <Trash2 size={14} />
                Delete Review
              </button>
            </>
          )}
          <button onClick={() => alert('Share feature coming soon!')}>
            <Share2 size={14} />
            Share Review
          </button>
          <button onClick={() => alert('Report feature coming soon!')}>
            <Flag size={14} />
            Report Review
          </button>
        </div>
      )}
    </div>
  )

  const handleEditSubmit = async (formData) => {
    try {
      await onEdit({
        rating: formData.rating,
        review_text: formData.reviewText,
        visit_date: formData.visitDate
      })
      setShowEditForm(false)
    } catch (error) {
      console.error('Edit review error:', error)
    }
  }

  const reviewText = review.review_text || ''
  const isLongText = reviewText.length > 200
  const displayText = showFullText || !isLongText 
    ? reviewText 
    : reviewText.substring(0, 200) + '...'

  return (
    <>
      <div className="review-card">
        <div className="review-header">
          {renderUserInfo()}
          {renderVendorInfo()}
          <div className="review-meta">
            <div className="rating-date">
              {renderStars(review.rating)}
              <span className="review-date">
                <Calendar size={12} />
                {formatDate(review.visit_date || review.created_at)}
              </span>
            </div>
            {renderActionMenu()}
          </div>
        </div>

        <div className="review-content">
          {reviewText && (
            <div className="review-text">
              <p>{displayText}</p>
              {isLongText && (
                <button 
                  className="read-more-btn"
                  onClick={() => setShowFullText(!showFullText)}
                >
                  {showFullText ? 'Show Less' : 'Read More'}
                </button>
              )}
            </div>
          )}

          {renderPhotos()}
        </div>

        <div className="review-footer">
          <div className="review-actions">
            <button 
              className="helpful-btn"
              onClick={onMarkHelpful}
            >
              <ThumbsUp size={14} />
              Helpful ({review.helpful_count || 0})
            </button>
            
            {review.is_verified && (
              <span className="verified-badge">
                ✓ Verified Visit
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Edit Form Modal */}
      {showEditForm && (
        <div className="modal-overlay" onClick={() => setShowEditForm(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <ReviewForm
              initialData={review}
              onSubmit={handleEditSubmit}
              onCancel={() => setShowEditForm(false)}
            />
          </div>
        </div>
      )}

      {/* Photo Modal */}
      {showPhotoModal && selectedPhoto && (
        <div className="photo-modal-overlay" onClick={() => setShowPhotoModal(false)}>
          <div className="photo-modal">
            <button 
              className="close-photo-btn"
              onClick={() => setShowPhotoModal(false)}
            >
              ×
            </button>
            <img src={selectedPhoto} alt="Review photo" />
            
            <div className="photo-navigation">
              {review.photos.map((photo, index) => (
                <button
                  key={index}
                  className={`photo-nav-btn ${photo === selectedPhoto ? 'active' : ''}`}
                  onClick={() => setSelectedPhoto(photo)}
                >
                  <img src={photo} alt={`Photo ${index + 1}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ReviewCard
