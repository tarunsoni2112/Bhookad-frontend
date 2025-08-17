import React, { useState } from 'react'
import { X, AlertTriangle } from 'lucide-react'
import { useModeration } from '../../hooks/useModeration'
import './ReportModal.css'

const ReportModal = ({ 
  isOpen, 
  onClose, 
  type = 'post', // 'post' or 'user'
  targetId,
  targetName = 'content'
}) => {
  const [reportType, setReportType] = useState('')
  const [reason, setReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const { reportPost, reportUser, getReportTypes, loading, error } = useModeration()

  const reportTypes = getReportTypes()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!reportType || !reason.trim()) {
      alert('Please select a report type and provide a reason')
      return
    }

    try {
      setIsSubmitting(true)

      if (type === 'post') {
        await reportPost(targetId, reportType, reason)
      } else {
        await reportUser(targetId, reportType, reason)
      }

      setSubmitted(true)
      setTimeout(() => {
        onClose()
        resetForm()
      }, 2000)
    } catch (err) {
      console.error('Report submission error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setReportType('')
    setReason('')
    setSubmitted(false)
    setIsSubmitting(false)
  }

  const handleClose = () => {
    onClose()
    resetForm()
  }

  if (!isOpen) return null

  return (
    <div className="report-modal-overlay" onClick={handleClose}>
      <div className="report-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="report-modal-header">
          <div className="report-header-content">
            <AlertTriangle size={24} className="report-icon" />
            <h2>Report {type === 'post' ? 'Post' : 'User'}</h2>
          </div>
          <button className="close-btn" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          /* Success State */
          <div className="report-success">
            <div className="success-icon">✅</div>
            <h3>Report Submitted</h3>
            <p>Thank you for helping keep our community safe. We'll review your report and take appropriate action.</p>
          </div>
        ) : (
          /* Report Form */
          <form onSubmit={handleSubmit} className="report-form">
            <div className="report-target">
              <p>You are reporting {type === 'post' ? 'a post' : `user "${targetName}"`}</p>
            </div>

            {/* Report Type Selection */}
            <div className="form-group">
              <label htmlFor="reportType">What's the issue?</label>
              <div className="report-types">
                {reportTypes.map(type => (
                  <label key={type.value} className="report-type-option">
                    <input
                      type="radio"
                      name="reportType"
                      value={type.value}
                      checked={reportType === type.value}
                      onChange={(e) => setReportType(e.target.value)}
                    />
                    <span className="radio-custom"></span>
                    <span className="report-type-label">{type.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Reason Text Area */}
            <div className="form-group">
              <label htmlFor="reason">
                Additional details (required)
                <span className="required">*</span>
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please provide specific details about why you're reporting this content..."
                rows="4"
                required
                maxLength="500"
              />
              <div className="char-count">
                {reason.length}/500 characters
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
                className="submit-btn"
                disabled={isSubmitting || !reportType || !reason.trim()}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>

            {/* Disclaimer */}
            <div className="report-disclaimer">
              <p>
                <strong>Note:</strong> False reports may result in action against your account. 
                Please only report content that violates our community guidelines.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default ReportModal
