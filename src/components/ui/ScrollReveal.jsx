import React, { useEffect, useRef, useState } from 'react'
import './ScrollReveal.css'

const ScrollReveal = ({ 
  children, 
  animation = 'fadeInUp',
  delay = 0,
  duration = 0.8,
  threshold = 0.1,
  triggerOnce = true,
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(false)
  const elementRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            setIsVisible(true)
          }, delay * 1000)
          
          if (triggerOnce) {
            observer.unobserve(entry.target)
          }
        } else if (!triggerOnce) {
          setIsVisible(false)
        }
      },
      {
        threshold,
        rootMargin: '50px'
      }
    )

    if (elementRef.current) {
      observer.observe(elementRef.current)
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current)
      }
    }
  }, [delay, threshold, triggerOnce])

  const animationClasses = [
    'scroll-reveal',
    animation,
    isVisible ? 'visible' : 'hidden',
    className
  ].filter(Boolean).join(' ')

  const animationStyle = {
    '--animation-duration': `${duration}s`,
    '--animation-delay': `${delay}s`
  }

  return (
    <div 
      ref={elementRef}
      className={animationClasses}
      style={animationStyle}
    >
      {children}
    </div>
  )
}

export default ScrollReveal
