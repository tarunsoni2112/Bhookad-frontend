import React, { useState, useRef, useEffect } from 'react'
import { 
  X, 
  Upload, 
  Video, 
  Image, 
  Link, 
  MapPin,
  AlertCircle,
  FileText,
  Camera,
  Play
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

const ContentForm = ({ onSubmit, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    vendorId: initialData?.vendor_id || '',
    postType: initialData?.post_type || 'review',
    contentUrl: initialData?.content_url || '',
    contentFile: null,
    screenshotFile: null
  })
  
  const [vendors, setVendors] = useState([])
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const contentFileRef = useRef(null)
  const screenshotFileRef = useRef(null)

  useEffect(() => {
    loadVendors()
  }, [])

  const loadVendors = async () => {
    try {
      const { data: vendorUsers, error } = await supabase
        .from('users')
        .select(`
          id,
          name,
          vendors(business_name, location_city)
        `)
        .eq('role', 'vendor')
        .eq('is_active', true)

      if (error) throw error

      const vendorList = vendorUsers
        .filter(user => user.vendors && user.vendors.length > 0)
        .map(user => ({
          id: user.id,
          name: user.vendors[0].business_name || user.name,
          location: user.vendors[0].location_city || 'Unknown'
        }))

      setVendors(vendorList)
    } catch (error) {
      console.error('Load vendors error:', error)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: null }))
  }

  const handleFileUpload = (e, fileType) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file
    if (fileType === 'content') {
      const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'image/jpeg', 'image/png', 'image/webp']
      const maxSize = 100 * 1024 * 1024 // 100MB

      if (!allowedTypes.includes(file.type)) {
        alert('Invalid file type. Please upload MP4, WebM, OGG videos or JPEG, PNG, WebP images.')
        return
      }

      if (file.size > maxSize) {
        alert('File too large. Maximum size is 100MB.')
        return
      }

      setFormData(prev => ({ ...prev, contentFile: file }))
    } else if (fileType === 'screenshot') {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
      const maxSize = 10 * 1024 * 1024 // 10MB

      if (!allowedTypes.includes(file.type)) {
        alert('Invalid screenshot type. Please upload JPEG, PNG, or WebP images.')
        return
      }

      if (file.size > maxSize) {
        alert('Screenshot too large. Maximum size is 10MB.')
        return
      }

      setFormData(prev => ({ ...prev, screenshotFile: file }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    } else if (formData.title.length < 5) {
      newErrors.title = 'Title must be at least 5 characters'
    } else if (formData.title.length > 255) {
      newErrors.title = 'Title too long (max 255 characters)'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required'
    } else if (formData.description.length > 2000) {
      newErrors.description = 'Description too long (max 2000 characters)'
    }

    if (!formData.vendorId) {
      newErrors.vendorId = 'Please select a restaurant'
    }

    if (!formData.contentUrl && !formData.contentFile) {
      newErrors.content = 'Please provide content URL or upload a file'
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
    setUploadProgress(0)

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      await onSubmit(formData)
      
      clearInterval(progressInterval)
      setUploadProgress(100)
    } catch (error) {
      console.error('Submit error:', error)
      alert('Failed to submit content')
    } finally {
      setSubmitting(false)
      setUploadProgress(0)
    }
  }

  const renderFileUpload = (fileType, label, icon, accept) => (
    <div className="file-upload-section">
      <label>{label}</label>
      <div className="upload-area">
        <input
          ref={fileType === 'content' ? contentFileRef : screenshotFileRef}
          type="file"
          accept={accept}
          onChange={(e) => handleFileUpload(e, fileType)}
          style={{ display: 'none' }}
        />
        
        <button
          type="button"
          className="upload-btn"
          onClick={() => {
            if (fileType === 'content') {
              contentFileRef.current?.click()
            } else {
              screenshotFileRef.current?.click()
            }
          }}
        >
          {icon}
          {formData[`${fileType}File`] ? 
            `Selected: ${formData[`${fileType}File`].name}` : 
            `Upload ${label}`
          }
        </button>
      </div>
    </div>
  )

  return (
    <div className="content-form">
      <div className="form-header">
        <h2>{initialData ? 'Edit Content' : 'Create New Content'}</h2>
        <button className="close-btn" onClick={onCancel}>
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Content Type */}
        <div className="form-group">
          <label htmlFor="postType">Content Type *</label>
          <select
            id="postType"
            name="postType"
            value={formData.postType}
            onChange={handleInputChange}
            className={errors.postType ? 'error' : ''}
          >
            <option value="review">Restaurant Review</option>
            <option value="promotion">Promotional Content</option>
            <option value="collaboration">Collaboration Post</option>
          </select>
          {errors.postType && <span className="error-text">{errors.postType}</span>}
        </div>

        {/* Title */}
        <div className="form-group">
          <label htmlFor="title">
            <FileText size={16} />
            Title *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Enter an engaging title for your content"
            className={errors.title ? 'error' : ''}
          />
          <div className="text-counter">
            {formData.title.length}/255 characters
          </div>
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        {/* Restaurant Selection */}
        <div className="form-group">
          <label htmlFor="vendorId">
            <MapPin size={16} />
            Restaurant *
          </label>
          <select
            id="vendorId"
            name="vendorId"
            value={formData.vendorId}
            onChange={handleInputChange}
            className={errors.vendorId ? 'error' : ''}
          >
            <option value="">Select a restaurant</option>
            {vendors.map(vendor => (
              <option key={vendor.id} value={vendor.id}>
                {vendor.name} - {vendor.location}
              </option>
            ))}
          </select>
          {errors.vendorId && <span className="error-text">{errors.vendorId}</span>}
        </div>

        {/* Description */}
        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe your experience, what you liked, food quality, service, ambiance..."
            rows={6}
            className={errors.description ? 'error' : ''}
          />
          <div className="text-counter">
            {formData.description.length}/2000 characters
          </div>
          {errors.description && <span className="error-text">{errors.description}</span>}
        </div>

        {/* Content URL */}
        <div className="form-group">
          <label htmlFor="contentUrl">
            <Link size={16} />
            Content URL (YouTube, Instagram, etc.)
          </label>
          <input
            id="contentUrl"
            name="contentUrl"
            type="url"
            value={formData.contentUrl}
            onChange={handleInputChange}
            placeholder="https://youtube.com/watch?v=..."
          />
          <p className="field-hint">
            Link to your video on YouTube, Instagram, or other platforms
          </p>
        </div>

        {/* File Uploads */}
        <div className="upload-section">
          <h3>Or Upload Files</h3>
          
          {renderFileUpload(
            'content',
            'Content File (Video/Image)',
            <Video size={20} />,
            'video/*,image/*'
          )}

          {renderFileUpload(
            'screenshot',
            'Thumbnail/Screenshot',
            <Camera size={20} />,
            'image/*'
          )}
        </div>

        {errors.content && <span className="error-text">{errors.content}</span>}

        {/* Content Guidelines */}
        <div className="content-guidelines">
          <div className="guidelines-header">
            <AlertCircle size={16} />
            <span>Content Guidelines</span>
          </div>
          <ul>
            <li>Create honest and authentic reviews</li>
            <li>Use high-quality videos and images</li>
            <li>Follow community standards and be respectful</li>
            <li>Include relevant details about food, service, and ambiance</li>
            <li>Content will be reviewed before going live</li>
          </ul>
        </div>

        {/* Upload Progress */}
        {submitting && uploadProgress > 0 && (
          <div className="upload-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <span>{uploadProgress}% uploaded</span>
          </div>
        )}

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
            {submitting ? 'Uploading...' : (initialData ? 'Update Content' : 'Submit for Review')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ContentForm
