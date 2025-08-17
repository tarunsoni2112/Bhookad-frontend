import React from 'react'
import './LoadingSpinner.css'

const LoadingSpinner = ({ 
  size = 'medium', // small, medium, large
  color = 'primary', // primary, secondary, white
  text = null,
  fullScreen = false
}) => {
  const getSpinnerClass = () => {
    let classes = ['loading-spinner', `size-${size}`, `color-${color}`]
    return classes.join(' ')
  }

  const content = (
    <div className={`spinner-container ${fullScreen ? 'fullscreen' : ''}`}>
      <div className={getSpinnerClass()}></div>
      {text && <p className="spinner-text">{text}</p>}
    </div>
  )

  return content
}

export default LoadingSpinner
