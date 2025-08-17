import React, { useState, useRef } from 'react'
import { 
  Star, 
  Camera, 
  X, 
  Upload,
  Calendar,
  MessageSquare,
  AlertCircle
} from 'lucide-react'

const ReviewForm = ({ onSubmit, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    rating: initialData?.rating || 0,
    reviewText: initialData?.review_text || '',
    visitDate: initialData?.visit_date || new Date().toISOString().split('T')[0],
    photos: []
  })
  
  const [hoveredRating, setHoveredRating] = useState(0)
  const [photoPreview, setPhotoPreview] = useState([])
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const fileInputRef = useRef(null)

  const handleRatingClick = (rating) => {
    setFormData(prev => ({ ...prev, rating }))
    setErrors(prev => ({ ...prev, rating: null }))
  }

  const handleTextChange = (e) => {
    const text = e.target.value
    if (text.length <= 1000) {
      setFormData(prev => ({ ...prev, reviewText: text }))
      setErrors(prev => ({ ...prev, reviewText: null }))
    }
  }

  const handleDateChange = (e) => {
    setFormData(prev => ({ ...prev, visitDate: e.target.value }))
  }

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files)
    const maxPhotos = 5
    const maxFileSize = 5 * 1024 * 1024 // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    // Validate files
    const validFiles = []
    const newPreviews = []

    for (const file of files) {
      if (formData.photos.length + validFiles.length >= maxPhotos) {
        alert(`Maximum ${maxPhotos} photos allowed`)
        break
      }

      if (!allowedTypes.includes(file.type)) {
        alert(`Invalid file type: ${file.name}. Only JPEG, PNG, and WebP are allowed.`)
        continue
      }

      if (file.size > maxFileSize) {
        alert(`File too large: ${file.name}. Maximum size is 5MB.`)
        continue
      }

      validFiles.push(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        newPreviews.push({
          file,
          url: e.target.result,
          name: file.name
        })
        
        if (newPreviews.length === validFiles.length) {
          setPhotoPreview(prev => [...prev, ...newPreviews])
        }
      }
      reader.readAsDataURL(file)
    }

    setFormData(prev => ({
      ...prev,
      photos: [...prev.photos, ...validFiles]
    }))
  }

  const removePhoto = (index) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }))
    setPhotoPreview(prev => prev.filter((_, i) => i !== index))
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.rating) {
      newErrors.rating = 'Please select a rating'
    }

    if (!formData.reviewText.trim()) {
      newErrors.reviewText = 'Please write a review'
    }

    if (formData.reviewText.length > 1000) {
      newErrors.reviewText = 'Review text is too long (max 1000 characters)'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setSubmitting(true)

    try {
      await onSubmit(formData)
    } catch (error) {
      console.error('Submit error:', error)
      alert('Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  const renderStarRating = () => (
    <div className="star-rating">
      <label>Rating *</label>
      <div className="stars">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            className={`star ${star <= (hoveredRating || formData.rating) ? 'active' : ''}`}
            onClick={() => handleRatingClick(star)}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
          >
            <Star size={24} fill="currentColor" />
          </button>
        ))}
      </div>
      {errors.rating && <span className="error-text">{errors.rating}</span>}
      <div className="rating-labels">
        <span>Poor</span>
        <span>Excellent</span>
      </div>
    </div>
  )

  const renderPhotoUpload = () => (
    <div className="photo-upload">
      <label>Photos (Optional)</label>
      <div className="upload-area">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhotoUpload}
          style={{ display: 'none' }}
        />
        
        <button
          type="button"
          className="upload-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={formData.photos.length >= 5}
        >
          <Camera size={20} />
          Add Photos ({formData.photos.length}/5)
        </button>
        
        <p className="upload-hint">
          Upload up to 5 photos (JPEG, PNG, WebP, max 5MB each)
        </p>
      </div>

      {photoPreview.length > 0 && (
        <div className="photo-preview">
          {photoPreview.map((photo, index) => (
            <div key={index} className="preview-item">
              <img src={photo.url} alt={`Preview ${index + 1}`} />
              <button
                type="button"
                className="remove-photo"
                onClick={() => removePhoto(index)}
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <div className="review-form">
      <div className="form-header">
        <h2>{initialData ? 'Edit Review' : 'Write a Review'}</h2>
        <button className="close-btn" onClick={onCancel}>
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Star Rating */}
        {renderStarRating()}

        {/* Visit Date */}
        <div className="form-group">
          <label htmlFor="visitDate">
            <Calendar size={16} />
            Visit Date
          </label>
          <input
            id="visitDate"
            type="date"
            value={formData.visitDate}
            onChange={handleDateChange}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>

        {/* Review Text */}
        <div className="form-group">
          <label htmlFor="reviewText">
            <MessageSquare size={16} />
            Your Review *
          </label>
          <textarea
            id="reviewText"
            value={formData.reviewText}
            onChange={handleTextChange}
            placeholder="Share your experience... What did you like? What could be improved?"
            rows={6}
            className={errors.reviewText ? 'error' : ''}
          />
          <div className="text-counter">
            {formData.reviewText.length}/1000 characters
          </div>
          {errors.reviewText && <span className="error-text">{errors.reviewText}</span>}
        </div>

        {/* Photo Upload */}
        {renderPhotoUpload()}

        {/* Guidelines */}
        <div className="review-guidelines">
          <div className="guidelines-header">
            <AlertCircle size={16} />
            <span>Review Guidelines</span>
          </div>
          <ul>
            <li>Be honest and helpful to other customers</li>
            <li>Focus on your personal experience</li>
            <li>Avoid offensive language or personal attacks</li>
            <li>Photos should be relevant to your visit</li>
          </ul>
        </div>

        {/* Form Actions */}
        <div className="form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="submit-btn"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : (initialData ? 'Update Review' : 'Submit Review')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ReviewForm
