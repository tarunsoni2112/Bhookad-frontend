import React, { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'
import imageCompression from 'browser-image-compression'

const ImageCropper = ({
  image,
  onCropComplete,
  onCancel,
  aspectRatio = 4/5, // Default to 4:5 (best for food posts)
  maxWidth = 1080
}) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [selectedAspectRatio, setSelectedAspectRatio] = useState(aspectRatio)

  // Instagram's supported aspect ratios (4:5 first for food posts)
  const aspectRatios = [
    { label: 'Portrait', value: 4/5, ratio: '4:5', emoji: '📱', desc: 'Best for food' },
    { label: 'Square', value: 1, ratio: '1:1', emoji: '⬜', desc: 'Classic' },
    { label: 'Landscape', value: 1.91, ratio: '1.91:1', emoji: '📺', desc: 'Wide view' }
  ]

  const onCropCompleteCallback = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const image = new Image()
      image.addEventListener('load', () => resolve(image))
      image.addEventListener('error', (error) => reject(error))
      image.setAttribute('crossOrigin', 'anonymous')
      image.src = url
    })

  const getCroppedImg = async (imageSrc, pixelCrop) => {
    const image = await createImage(imageSrc)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    canvas.width = pixelCrop.width
    canvas.height = pixelCrop.height

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    )

    return new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', 0.9)
    })
  }

  const handleSave = async () => {
    try {
      if (!croppedAreaPixels) return

      // Get cropped image
      const croppedImage = await getCroppedImg(image, croppedAreaPixels)
      
      // Compress image
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: maxWidth,
        useWebWorker: true,
        fileType: 'image/jpeg'
      }
      
      const compressedFile = await imageCompression(croppedImage, options)
      
      // Create preview URL
      const previewUrl = URL.createObjectURL(compressedFile)
      
      onCropComplete({
        file: compressedFile,
        preview: previewUrl,
        aspectRatio: selectedAspectRatio
      })
    } catch (error) {
      console.error('Error processing image:', error)
    }
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px',
        backgroundColor: '#000',
        color: 'white'
      }}>
        <button 
          onClick={onCancel}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          Cancel
        </button>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
          Crop Image
        </h3>
        <button 
          onClick={handleSave}
          style={{
            background: '#0095f6',
            border: 'none',
            color: 'white',
            fontSize: '16px',
            fontWeight: '600',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Done
        </button>
      </div>

      {/* Aspect Ratio Selector */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '12px',
        padding: '12px',
        backgroundColor: '#000'
      }}>
        {aspectRatios.map((ratio) => (
          <button
            key={ratio.value}
            onClick={() => setSelectedAspectRatio(ratio.value)}
            style={{
              background: selectedAspectRatio === ratio.value ? '#0095f6' : 'transparent',
              border: '1px solid #333',
              color: 'white',
              padding: '10px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              if (selectedAspectRatio !== ratio.value) {
                e.target.style.backgroundColor = '#333'
              }
            }}
            onMouseLeave={(e) => {
              if (selectedAspectRatio !== ratio.value) {
                e.target.style.backgroundColor = 'transparent'
              }
            }}
          >
            <span style={{ fontSize: '16px' }}>{ratio.emoji}</span>
            <span style={{ fontWeight: '600' }}>{ratio.ratio}</span>
            <span style={{ fontSize: '10px', opacity: 0.8 }}>{ratio.desc}</span>
          </button>
        ))}
      </div>

      {/* Cropper */}
      <div style={{ position: 'relative', flex: 1, backgroundColor: '#000' }}>
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={selectedAspectRatio}
          onCropChange={setCrop}
          onCropComplete={onCropCompleteCallback}
          onZoomChange={setZoom}
          style={{
            containerStyle: {
              backgroundColor: '#000'
            }
          }}
        />
      </div>

      {/* Zoom Control */}
      <div style={{
        padding: '16px',
        backgroundColor: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px'
      }}>
        <span style={{ color: 'white', fontSize: '14px' }}>Zoom:</span>
        <input
          type="range"
          value={zoom}
          min={1}
          max={3}
          step={0.1}
          onChange={(e) => setZoom(e.target.value)}
          style={{
            width: '200px',
            accentColor: '#0095f6'
          }}
        />
      </div>
    </div>
  )
}

export default ImageCropper
