// Smooth Scroll Utilities - Simple and Effective

export const smoothScrollTo = (elementId, offset = 80) => {
  const element = document.getElementById(elementId)
  if (element) {
    const elementPosition = element.getBoundingClientRect().top
    const offsetPosition = elementPosition + window.pageYOffset - offset

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    })
  }
}

export const smoothScrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

export const smoothScrollToElement = (element, offset = 80) => {
  if (element) {
    const elementPosition = element.getBoundingClientRect().top
    const offsetPosition = elementPosition + window.pageYOffset - offset

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    })
  }
}

// Enhanced smooth scroll with easing (CSS-based)
export const enhancedSmoothScroll = (target, duration = 1000) => {
  const targetElement = typeof target === 'string' 
    ? document.getElementById(target) 
    : target

  if (!targetElement) return

  const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - 80
  const startPosition = window.pageYOffset
  const distance = targetPosition - startPosition
  let startTime = null

  const easeInOutQuart = (t) => {
    return t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t
  }

  const animation = (currentTime) => {
    if (startTime === null) startTime = currentTime
    const timeElapsed = currentTime - startTime
    const progress = Math.min(timeElapsed / duration, 1)
    const ease = easeInOutQuart(progress)

    window.scrollTo(0, startPosition + distance * ease)

    if (timeElapsed < duration) {
      requestAnimationFrame(animation)
    }
  }

  requestAnimationFrame(animation)
}

// Add smooth scroll to all anchor links
export const initializeSmoothScrolling = () => {
  document.addEventListener('DOMContentLoaded', () => {
    // Handle anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]')
    
    anchorLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault()
        const targetId = link.getAttribute('href').substring(1)
        
        if (targetId) {
          smoothScrollTo(targetId)
        } else {
          smoothScrollToTop()
        }
      })
    })
  })
}

// Initialize on import
if (typeof window !== 'undefined') {
  initializeSmoothScrolling()
}
