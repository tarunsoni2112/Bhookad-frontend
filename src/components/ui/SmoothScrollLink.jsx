import React from 'react'
import { useLenis } from '../../hooks/useLenis'

const SmoothScrollLink = ({ 
  to, 
  children, 
  className = '', 
  offset = 0,
  duration = 1.2,
  onClick = null,
  ...props 
}) => {
  const { scrollTo } = useLenis()

  const handleClick = (e) => {
    e.preventDefault()
    
    // Call custom onClick if provided
    if (onClick) {
      onClick(e)
    }
    
    // Smooth scroll to target
    if (to.startsWith('#')) {
      const targetId = to.substring(1)
      const targetElement = document.getElementById(targetId)
      
      if (targetElement) {
        scrollTo(targetElement, {
          offset: offset,
          duration: duration
        })
      }
    } else if (to === 'top') {
      scrollTo(0, { duration: duration })
    }
  }

  return (
    <a
      href={to.startsWith('#') ? to : '#'}
      className={className}
      onClick={handleClick}
      {...props}
    >
      {children}
    </a>
  )
}

export default SmoothScrollLink
