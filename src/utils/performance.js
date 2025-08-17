// Performance monitoring utilities

export const measurePerformance = (name, fn) => {
  return async (...args) => {
    const start = performance.now()
    try {
      const result = await fn(...args)
      const end = performance.now()
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`⚡ ${name}: ${(end - start).toFixed(2)}ms`)
      }
      
      return result
    } catch (error) {
      const end = performance.now()
      
      if (process.env.NODE_ENV === 'development') {
        console.error(`❌ ${name} failed after ${(end - start).toFixed(2)}ms:`, error)
      }
      
      throw error
    }
  }
}

export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export const throttle = (func, limit) => {
  let inThrottle
  return function() {
    const args = arguments
    const context = this
    if (!inThrottle) {
      func.apply(context, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

export const lazyLoad = (importFunc) => {
  return React.lazy(() => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(importFunc())
      }, 100) // Small delay to prevent flash
    })
  })
}

export const preloadImage = (src) => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export const preloadImages = async (urls) => {
  try {
    const promises = urls.map(url => preloadImage(url))
    await Promise.all(promises)
    console.log(`✅ Preloaded ${urls.length} images`)
  } catch (error) {
    console.warn('⚠️ Some images failed to preload:', error)
  }
}

export const getPageLoadMetrics = () => {
  if (typeof window === 'undefined') return null
  
  const navigation = performance.getEntriesByType('navigation')[0]
  if (!navigation) return null
  
  return {
    dns: navigation.domainLookupEnd - navigation.domainLookupStart,
    tcp: navigation.connectEnd - navigation.connectStart,
    request: navigation.responseStart - navigation.requestStart,
    response: navigation.responseEnd - navigation.responseStart,
    dom: navigation.domContentLoadedEventEnd - navigation.responseEnd,
    load: navigation.loadEventEnd - navigation.loadEventStart,
    total: navigation.loadEventEnd - navigation.navigationStart
  }
}

export const logPageLoadMetrics = () => {
  if (process.env.NODE_ENV !== 'development') return
  
  setTimeout(() => {
    const metrics = getPageLoadMetrics()
    if (metrics) {
      console.group('📊 Page Load Metrics')
      console.log(`DNS: ${metrics.dns.toFixed(2)}ms`)
      console.log(`TCP: ${metrics.tcp.toFixed(2)}ms`)
      console.log(`Request: ${metrics.request.toFixed(2)}ms`)
      console.log(`Response: ${metrics.response.toFixed(2)}ms`)
      console.log(`DOM: ${metrics.dom.toFixed(2)}ms`)
      console.log(`Load: ${metrics.load.toFixed(2)}ms`)
      console.log(`Total: ${metrics.total.toFixed(2)}ms`)
      console.groupEnd()
    }
  }, 1000)
}

export const measureComponentRender = (Component, name) => {
  return React.memo(React.forwardRef((props, ref) => {
    const renderStart = performance.now()
    
    React.useEffect(() => {
      const renderEnd = performance.now()
      if (process.env.NODE_ENV === 'development') {
        console.log(`🎨 ${name} render: ${(renderEnd - renderStart).toFixed(2)}ms`)
      }
    })
    
    return <Component {...props} ref={ref} />
  }))
}

export const cacheWithExpiry = (key, data, expiryMinutes = 30) => {
  const item = {
    data,
    expiry: Date.now() + (expiryMinutes * 60 * 1000)
  }
  localStorage.setItem(key, JSON.stringify(item))
}

export const getCachedData = (key) => {
  try {
    const item = localStorage.getItem(key)
    if (!item) return null
    
    const parsed = JSON.parse(item)
    if (Date.now() > parsed.expiry) {
      localStorage.removeItem(key)
      return null
    }
    
    return parsed.data
  } catch (error) {
    console.warn('Cache read error:', error)
    return null
  }
}

export const clearExpiredCache = () => {
  const keys = Object.keys(localStorage)
  keys.forEach(key => {
    try {
      const item = localStorage.getItem(key)
      if (item) {
        const parsed = JSON.parse(item)
        if (parsed.expiry && Date.now() > parsed.expiry) {
          localStorage.removeItem(key)
        }
      }
    } catch (error) {
      // Not a cached item, ignore
    }
  })
}

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  // Log page load metrics
  logPageLoadMetrics()
  
  // Clear expired cache on app start
  clearExpiredCache()
  
  // Monitor long tasks
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            console.warn(`⚠️ Long task detected: ${entry.duration.toFixed(2)}ms`)
          }
        }
      })
      observer.observe({ entryTypes: ['longtask'] })
    } catch (error) {
      // PerformanceObserver not supported
    }
  }
}
