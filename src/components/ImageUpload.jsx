import React, { useState, useRef } from 'react'
import ImageCropper from './ImageCropper'

const ImageUpload = ({ onImageSelect, multiple = false, className = '' }) => {
  const [showCropper, setShowCropper] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  const [croppedImages, setCroppedImages] = useState([])
  const fileInputRef = useRef(null)

  const handleFileSelect = (event) => {
    const file = event.target.files[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Image size should be less than 10MB')
      return
    }

    // Create preview URL
    const reader = new FileReader()
    reader.onload = (e) => {
      setSelectedImage(e.target.result)
      setShowCropper(true)
    }
    reader.readAsDataURL(file)
  }

  const handleCropComplete = (croppedData) => {
    if (multiple) {
      setCroppedImages(prev => [...prev, croppedData])
    } else {
      setCroppedImages([croppedData])
    }
    
    setShowCropper(false)
    setSelectedImage(null)
    
    // Call parent callback
    if (onImageSelect) {
      onImageSelect(multiple ? [...croppedImages, croppedData] : croppedData)
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleCropCancel = () => {
    setShowCropper(false)
    setSelectedImage(null)
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeImage = (index) => {
    const newImages = croppedImages.filter((_, i) => i !== index)
    setCroppedImages(newImages)
    
    if (onImageSelect) {
      onImageSelect(multiple ? newImages : null)
    }
  }

  return (
    <div className={className}>
      {/* Upload Button */}
      <div style={{
        border: '2px dashed #dbdbdb',
        borderRadius: '8px',
        padding: '20px',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'border-color 0.2s',
        backgroundColor: '#fafafa'
      }}
      onClick={() => fileInputRef.current?.click()}
      onMouseEnter={(e) => e.target.style.borderColor = '#0095f6'}
      onMouseLeave={(e) => e.target.style.borderColor = '#dbdbdb'}
      >
        <div style={{
          fontSize: '48px',
          marginBottom: '12px',
          color: '#8e8e8e'
        }}>
          📸
        </div>
        <p style={{
          margin: 0,
          fontSize: '16px',
          color: '#8e8e8e',
          fontWeight: '500'
        }}>
          Click to upload image
        </p>
        <p style={{
          margin: '4px 0 0 0',
          fontSize: '12px',
          color: '#c7c7c7'
        }}>
          Supports 1:1, 4:5, and 1.91:1 aspect ratios
        </p>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        multiple={multiple}
      />

      {/* Image Previews */}
      {croppedImages.length > 0 && (
        <div style={{
          marginTop: '16px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          {croppedImages.map((image, index) => (
            <div key={index} style={{
              position: 'relative',
              width: '120px',
              height: '120px',
              borderRadius: '8px',
              overflow: 'hidden',
              border: '1px solid #dbdbdb'
            }}>
              <img
                src={image.preview}
                alt={`Preview ${index + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              <button
                onClick={() => removeImage(index)}
                style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  background: 'rgba(0, 0, 0, 0.7)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Image Cropper Modal */}
      {showCropper && selectedImage && (
        <ImageCropper
          image={selectedImage}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspectRatio={4/5} // Default to 4:5 (best for food)
          maxWidth={1080}
        />
      )}
    </div>
  )
}

export default ImageUpload
