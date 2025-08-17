import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Image, MapPin, Hash, X, Sparkles } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import ImageUpload from '../components/ImageUpload'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { classifyFoodImage, suggestTagsFromText, analyzeImageColors } from '../utils/aiClassifier'
import './BiteCreate.css'

const BiteCreate = () => {
  const [content, setContent] = useState('')
  const [location, setLocation] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [croppedImageData, setCroppedImageData] = useState(null)
  const [foodTags, setFoodTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [aiSuggestions, setAiSuggestions] = useState([])
  const [analyzingImage, setAnalyzingImage] = useState(false)
  
  const { user } = useAuth()
  const navigate = useNavigate()

  const popularTags = [
    'Street Food', 'North Indian', 'South Indian', 'Chinese', 'Italian',
    'Fast Food', 'Desserts', 'Beverages', 'Spicy', 'Sweet', 'Healthy',
    'Momos', 'Chole Bhature', 'Pav Bhaji', 'Biryani', 'Pizza'
  ]

  // New handler for cropped images from ImageUpload component
  const handleCroppedImageSelect = async (croppedData) => {
    if (croppedData) {
      setCroppedImageData(croppedData)
      setSelectedImage(croppedData.file)
      setImagePreview(croppedData.preview)
      setError('')

      // AI Food Classification
      await analyzeImageWithAI(croppedData.file)
    }
  }

  // Legacy handler (keeping for compatibility)
  const handleImageSelect = async (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Image size should be less than 5MB')
        return
      }

      setSelectedImage(file)
      const reader = new FileReader()
      reader.onload = (e) => setImagePreview(e.target.result)
      reader.readAsDataURL(file)
      setError('')

      // AI Food Classification
      await analyzeImageWithAI(file)
    }
  }

  const analyzeImageWithAI = async (imageFile) => {
    try {
      setAnalyzingImage(true)

      // Run AI classification
      const classificationResult = await classifyFoodImage(imageFile)

      if (classificationResult.success) {
        const suggestions = classificationResult.predictions.map(p => p.label)
        setAiSuggestions(suggestions)

        // Auto-add top prediction if confidence is high
        const topPrediction = classificationResult.predictions[0]
        if (topPrediction && topPrediction.confidence > 0.7) {
          addTag(topPrediction.label)
        }
      }

      // Also analyze colors for additional hints
      const colorHints = await analyzeImageColors(imageFile)
      if (colorHints.length > 0) {
        setAiSuggestions(prev => [...new Set([...prev, ...colorHints])])
      }

    } catch (error) {
      console.error('AI analysis failed:', error)
    } finally {
      setAnalyzingImage(false)
    }
  }

  const addTag = (tag) => {
    if (!foodTags.includes(tag) && foodTags.length < 5) {
      setFoodTags([...foodTags, tag])
    }
  }

  const removeTag = (tagToRemove) => {
    setFoodTags(foodTags.filter(tag => tag !== tagToRemove))
  }

  const handleTagInputKeyPress = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      addTag(tagInput.trim())
      setTagInput('')
    }
  }

  const handleContentChange = (e) => {
    const newContent = e.target.value
    setContent(newContent)

    // AI text analysis for tag suggestions
    if (newContent.length > 10) {
      const textSuggestions = suggestTagsFromText(newContent)
      setAiSuggestions(prev => [...new Set([...prev, ...textSuggestions])])
    }
  }

  const uploadImage = async () => {
    if (!selectedImage) return null

    try {
      // Use cropped image if available, otherwise use selected image
      const imageToUpload = croppedImageData ? croppedImageData.file : selectedImage
      const fileName = `${user.id}-${Date.now()}.jpg` // Always use .jpg for compressed images

      const { data, error } = await supabase.storage
        .from('posts')
        .upload(fileName, imageToUpload)

      if (error) throw error

      const { data: { publicUrl } } = supabase.storage
        .from('posts')
        .getPublicUrl(fileName)

      return {
        url: publicUrl,
        aspectRatio: croppedImageData?.aspectRatio || 1 // Store aspect ratio for display
      }
    } catch (error) {
      console.error('Error uploading image:', error)
      throw new Error('Failed to upload image')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!content.trim()) {
      setError('Please write something about your food!')
      return
    }

    if (!user) {
      setError('Please login to create a post')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Upload image if selected
      let imageData = null
      if (selectedImage) {
        imageData = await uploadImage()
      }

      // Create post
      const { data, error } = await supabase
        .from('posts')
        .insert({
          user_id: user.id,
          content: content.trim(),
          image_url: typeof imageData === 'string' ? imageData : imageData?.url,
          aspect_ratio: imageData?.aspectRatio || null,
          location: location.trim() || null,
          food_tags: foodTags.length > 0 ? foodTags : null
        })
        .select()
        .single()

      if (error) throw error

      // Success - redirect to bite feed
      navigate('/bite')
    } catch (err) {
      console.error('Error creating post:', err)
      setError('Failed to create post. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <BiteLayout currentPage="create">
      <div className="bite-create">
        <div className="create-header">
          <h2>Share Your Food Experience 🍛</h2>
          <p>Tell the world about delicious food you found or made!</p>
        </div>

        <form onSubmit={handleSubmit} className="create-form">
          {/* Content Input */}
          <div className="form-group">
            <textarea
              value={content}
              onChange={handleContentChange}
              placeholder="What's cooking? Share your food story..."
              className="content-input"
              rows={4}
              maxLength={500}
            />
            <div className="char-count">
              {content.length}/500
            </div>
          </div>

          {/* Instagram-Style Image Upload */}
          <div className="form-group">
            <label className="form-label">
              <Camera size={18} />
              Add Photo
            </label>

            <ImageUpload
              onImageSelect={handleCroppedImageSelect}
              className="instagram-image-upload"
            />

            {analyzingImage && (
              <div className="ai-analyzing" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '12px',
                padding: '12px',
                backgroundColor: '#f0f8ff',
                borderRadius: '8px',
                fontSize: '14px',
                color: '#0095f6'
              }}>
                <Sparkles size={16} />
                <span>AI analyzing food...</span>
              </div>
            )}
          </div>

          {/* Location Input */}
          <div className="form-group">
            <div className="location-input">
              <MapPin size={18} />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Add location (e.g., CP Delhi, Karol Bagh)"
                maxLength={100}
              />
            </div>
          </div>

          {/* Food Tags */}
          <div className="form-group">
            <label className="form-label">
              <Hash size={18} />
              Food Tags (Max 5)
            </label>
            
            {/* Selected Tags */}
            {foodTags.length > 0 && (
              <div className="selected-tags">
                {foodTags.map((tag, index) => (
                  <span key={index} className="selected-tag">
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="remove-tag"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Tag Input */}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleTagInputKeyPress}
              placeholder="Type a food tag and press Enter"
              className="tag-input"
              disabled={foodTags.length >= 5}
            />

            {/* AI Suggestions */}
            {aiSuggestions.length > 0 && (
              <div className="ai-suggestions">
                <p>
                  <Sparkles size={16} />
                  AI suggested tags:
                </p>
                <div className="tag-suggestions">
                  {aiSuggestions.slice(0, 8).map((tag, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => addTag(tag)}
                      className={`tag-suggestion ai-suggestion ${foodTags.includes(tag) ? 'selected' : ''}`}
                      disabled={foodTags.includes(tag) || foodTags.length >= 5}
                    >
                      <Sparkles size={12} />
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Popular Tags */}
            <div className="popular-tags">
              <p>Popular tags:</p>
              <div className="tag-suggestions">
                {popularTags.map((tag, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => addTag(tag)}
                    className={`tag-suggestion ${foodTags.includes(tag) ? 'selected' : ''}`}
                    disabled={foodTags.includes(tag) || foodTags.length >= 5}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="submit-btn"
            disabled={loading || !content.trim()}
          >
            {loading ? '🔄 Posting...' : '🚀 Share Post'}
          </button>
        </form>
      </div>
    </BiteLayout>
  )
}

export default BiteCreate
