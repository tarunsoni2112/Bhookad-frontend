import React, { useState, useEffect } from 'react'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import './Toast.css'

const ToastNotification = ({ 
  id,
  type = 'info', 
  title, 
  message, 
  duration = 5000,
  onClose,
  action
}) => {
  const [isVisible, setIsVisible] = useState(false)
  const [isExiting, setIsExiting] = useState(false)

  useEffect(() => {
    // Show toast with animation
    const showTimer = setTimeout(() => {
      setIsVisible(true)
    }, 100)

    // Auto hide after duration
    const hideTimer = setTimeout(() => {
      handleClose()
    }, duration)

    return () => {
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
    }
  }, [duration])

  const handleClose = () => {
    setIsExiting(true)
    setTimeout(() => {
      onClose(id)
    }, 300)
  }

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} />
      case 'error':
        return <AlertCircle size={20} />
      case 'warning':
        return <AlertTriangle size={20} />
      case 'info':
      default:
        return <Info size={20} />
    }
  }

  return (
    <div 
      className={`toast-notification ${type} ${isVisible ? 'visible' : ''} ${isExiting ? 'exiting' : ''}`}
    >
      <div className="toast-icon">
        {getIcon()}
      </div>
      
      <div className="toast-content">
        {title && <div className="toast-title">{title}</div>}
        <div className="toast-message">{message}</div>
        {action && (
          <button className="toast-action" onClick={action.onClick}>
            {action.label}
          </button>
        )}
      </div>
      
      <button className="toast-close" onClick={handleClose}>
        <X size={16} />
      </button>
    </div>
  )
}

// Toast Container Component
const ToastContainer = () => {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    // Listen for toast events
    const handleToast = (event) => {
      const { detail } = event
      addToast(detail)
    }

    window.addEventListener('show-toast', handleToast)
    return () => window.removeEventListener('show-toast', handleToast)
  }, [])

  const addToast = (toastData) => {
    const id = Date.now() + Math.random()
    const toast = { id, ...toastData }
    
    setToasts(prev => [...prev, toast])
  }

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <ToastNotification
          key={toast.id}
          {...toast}
          onClose={removeToast}
        />
      ))}
    </div>
  )
}

// Toast Service
export const toast = {
  success: (message, options = {}) => {
    window.dispatchEvent(new CustomEvent('show-toast', {
      detail: { type: 'success', message, ...options }
    }))
  },
  
  error: (message, options = {}) => {
    window.dispatchEvent(new CustomEvent('show-toast', {
      detail: { type: 'error', message, ...options }
    }))
  },
  
  warning: (message, options = {}) => {
    window.dispatchEvent(new CustomEvent('show-toast', {
      detail: { type: 'warning', message, ...options }
    }))
  },
  
  info: (message, options = {}) => {
    window.dispatchEvent(new CustomEvent('show-toast', {
      detail: { type: 'info', message, ...options }
    }))
  },
  
  custom: (options) => {
    window.dispatchEvent(new CustomEvent('show-toast', {
      detail: options
    }))
  }
}

export default ToastContainer
