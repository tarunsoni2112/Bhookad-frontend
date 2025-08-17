import React, { useState } from 'react'
import { X, UserX, AlertTriangle } from 'lucide-react'
import { useModeration } from '../../hooks/useModeration'
import './BlockUserModal.css'

const BlockUserModal = ({ 
  isOpen, 
  onClose, 
  userId,
  userName = 'User',
  onBlockSuccess = null
}) => {
  const [reason, setReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [blocked, setBlocked] = useState(false)

  const { blockUser, loading, error } = useModeration()

  const handleBlock = async (e) => {
    e.preventDefault()
    
    try {
      setIsSubmitting(true)
      await blockUser(userId, reason)
      setBlocked(true)
      
      if (onBlockSuccess) {
        onBlockSuccess(userId)
      }
      
      setTimeout(() => {
        onClose()
        resetForm()
      }, 2000)
    } catch (err) {
      console.error('Block user error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setReason('')
    setBlocked(false)
    setIsSubmitting(false)
  }

  const handleClose = () => {
    onClose()
    resetForm()
  }

  if (!isOpen) return null

  return (
    <div className="block-modal-overlay" onClick={handleClose}>
      <div className="block-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="block-modal-header">
          <div className="block-header-content">
            <UserX size={24} className="block-icon" />
            <h2>Block User</h2>
          </div>
          <button className="close-btn" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        {blocked ? (
          /* Success State */
          <div className="block-success">
            <div className="success-icon">🚫</div>
            <h3>User Blocked</h3>
            <p>
              <strong>{userName}</strong> has been blocked. You won't see their posts, 
              and they won't be able to message you or interact with your content.
            </p>
          </div>
        ) : (
          /* Block Form */
          <div className="block-form-container">
            <div className="block-warning">
              <AlertTriangle size={20} />
              <div>
                <h4>Are you sure you want to block {userName}?</h4>
                <p>When you block someone:</p>
                <ul>
                  <li>You won't see their posts in your feed</li>
                  <li>They won't be able to message you</li>
                  <li>They won't be able to comment on your posts</li>
                  <li>You can unblock them anytime from your settings</li>
                </ul>
              </div>
            </div>

            <form onSubmit={handleBlock} className="block-form">
              {/* Optional Reason */}
              <div className="form-group">
                <label htmlFor="reason">
                  Reason for blocking (optional)
                </label>
                <textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Why are you blocking this user? (This is private and only for your reference)"
                  rows="3"
                  maxLength="200"
                />
                <div className="char-count">
                  {reason.length}/200 characters
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="error-message">
                  <AlertTriangle size={16} />
                  {error}
                </div>
              )}

              {/* Form Actions */}
              <div className="form-actions">
                <button 
                  type="button" 
                  className="cancel-btn"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="block-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Blocking...' : `Block ${userName}`}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default BlockUserModal
