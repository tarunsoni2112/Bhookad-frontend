import React, { useState, useRef, useEffect } from 'react'
import { ImageIcon } from 'lucide-react'
import './OptimizedImage.css'

const OptimizedImage = ({
  src,
  alt = '',
  width,
  height,
  className = '',
  placeholder = 'blur', // 'blur', 'skeleton', 'none'
  quality = 80,
  lazy = true,
  fallback = null,
  onLoad = null,
  onError = null,
  ...props
}) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [isInView, setIsInView] = useState(!lazy)
  const imgRef = useRef(null)
  const observerRef = useRef(null)

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (!lazy || isInView) return

    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observerRef.current?.disconnect()
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    )

    if (imgRef.current) {
      observerRef.current.observe(imgRef.current)
    }

    return () => {
      observerRef.current?.disconnect()
    }
  }, [lazy, isInView])

  // Generate optimized image URL
  const getOptimizedSrc = (originalSrc) => {
    if (!originalSrc) return ''
    
    // If it's an Unsplash URL, add optimization parameters
    if (originalSrc.includes('unsplash.com')) {
      const url = new URL(originalSrc)
      if (width) url.searchParams.set('w', width.toString())
      if (height) url.searchParams.set('h', height.toString())
      url.searchParams.set('q', quality.toString())
      url.searchParams.set('auto', 'format')
      return url.toString()
    }
    
    return originalSrc
  }

  const handleLoad = () => {
    setIsLoaded(true)
    if (onLoad) onLoad()
  }

  const handleError = () => {
    setHasError(true)
    if (onError) onError()
  }

  const renderPlaceholder = () => {
    if (placeholder === 'skeleton') {
      return (
        <div className="image-skeleton" style={{ width, height }}>
          <div className="skeleton-shimmer"></div>
        </div>
      )
    }
    
    if (placeholder === 'blur') {
      return (
        <div className="image-blur-placeholder" style={{ width, height }}>
          <ImageIcon size={Math.min(width || 48, height || 48, 48)} />
        </div>
      )
    }
    
    return null
  }

  const renderFallback = () => {
    if (fallback) {
      return fallback
    }
    
    return (
      <div className="image-fallback" style={{ width, height }}>
        <ImageIcon size={Math.min(width || 48, height || 48, 48)} />
        <span>Image not available</span>
      </div>
    )
  }

  const imageClasses = [
    'optimized-image',
    className,
    isLoaded ? 'loaded' : 'loading',
    hasError ? 'error' : ''
  ].filter(Boolean).join(' ')

  return (
    <div 
      ref={imgRef}
      className="optimized-image-container"
      style={{ width, height }}
    >
      {/* Placeholder */}
      {!isLoaded && !hasError && renderPlaceholder()}
      
      {/* Error Fallback */}
      {hasError && renderFallback()}
      
      {/* Actual Image */}
      {isInView && !hasError && (
        <img
          src={getOptimizedSrc(src)}
          alt={alt}
          width={width}
          height={height}
          className={imageClasses}
          onLoad={handleLoad}
          onError={handleError}
          loading={lazy ? 'lazy' : 'eager'}
          decoding="async"
          {...props}
        />
      )}
    </div>
  )
}

export default OptimizedImage
