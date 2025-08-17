import React, { useEffect, useRef, useState } from 'react'
import './ParallaxSection.css'

const ParallaxSection = ({ 
  children, 
  speed = 0.5, 
  className = '',
  backgroundImage = null,
  overlay = true,
  overlayOpacity = 0.4
}) => {
  const [offset, setOffset] = useState(0)
  const parallaxRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      if (parallaxRef.current) {
        const rect = parallaxRef.current.getBoundingClientRect()
        const scrolled = window.pageYOffset
        const rate = scrolled * -speed
        
        // Only apply parallax when element is in viewport
        if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
          setOffset(rate)
        }
      }
    }

    // Throttle scroll events for better performance
    let ticking = false
    const throttledScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll()
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', throttledScroll, { passive: true })
    
    // Initial call
    handleScroll()

    return () => {
      window.removeEventListener('scroll', throttledScroll)
    }
  }, [speed])

  const parallaxStyle = {
    transform: `translateY(${offset}px)`,
    ...(backgroundImage && {
      backgroundImage: `url(${backgroundImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed'
    })
  }

  return (
    <div 
      ref={parallaxRef}
      className={`parallax-section ${className}`}
      style={parallaxStyle}
    >
      {overlay && backgroundImage && (
        <div 
          className="parallax-overlay"
          style={{ opacity: overlayOpacity }}
        />
      )}
      <div className="parallax-content">
        {children}
      </div>
    </div>
  )
}

export default ParallaxSection
