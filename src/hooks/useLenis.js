import { useEffect, useRef } from 'react'
import Lenis from 'lenis'

export const useLenis = (options = {}) => {
  const lenisRef = useRef(null)

  useEffect(() => {
    // Initialize Lenis with custom options
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
      ...options
    })

    lenisRef.current = lenis

    // Animation frame loop
    function raf(time) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)

    // Cleanup
    return () => {
      lenis.destroy()
    }
  }, [])

  // Scroll to element
  const scrollTo = (target, options = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset: 0,
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        ...options
      })
    }
  }

  // Scroll to top
  const scrollToTop = () => {
    scrollTo(0, { duration: 1.5 })
  }

  // Stop scrolling
  const stop = () => {
    if (lenisRef.current) {
      lenisRef.current.stop()
    }
  }

  // Start scrolling
  const start = () => {
    if (lenisRef.current) {
      lenisRef.current.start()
    }
  }

  return {
    lenis: lenisRef.current,
    scrollTo,
    scrollToTop,
    stop,
    start
  }
}
