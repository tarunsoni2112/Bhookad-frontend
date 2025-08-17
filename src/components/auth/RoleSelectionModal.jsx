import React, { useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import './RoleSelectionModal.css'

const RoleSelectionModal = ({ isOpen, onClose, onRoleSelected }) => {
  const [selectedRole, setSelectedRole] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()

  const roleOptions = [
    {
      id: 'vendor',
      title: '🍲 I want to promote my food stall/business',
      description: 'Get more customers and grow your food business',
      icon: '🍲',
      color: '#FF6B35',
      redirect: '/vendor/dashboard'
    },
    {
      id: 'vlogger',
      title: '🎥 I want to earn by promoting food vendors',
      description: 'Create content and earn money by reviewing food',
      icon: '🎥',
      color: '#f7931e',
      redirect: '/vlogger/dashboard'
    },
    {
      id: 'homechef',
      title: '🏠 I want to cook and sell homemade food',
      description: 'Share your home cooking and earn from your kitchen',
      icon: '🏠',
      color: '#10B981',
      redirect: '/bite/homechef-dashboard'
    },
    {
      id: 'user',
      title: '👀 I just want to explore and discover tasty street food',
      description: 'Find amazing food vendors and read reviews',
      icon: '👀',
      color: '#FCA5A5',
      redirect: '/'
    }
  ]

  const handleRoleSelect = async (role) => {
    if (!user) {
      setError('User not authenticated')
      return
    }

    setSelectedRole(role.id)
    setLoading(true)
    setError('')

    try {
      // Update user role in Supabase
      const { error: updateError } = await supabase
        .from('users')
        .update({ role: role.id })
        .eq('id', user.id)

      if (updateError) {
        throw updateError
      }

      // Success - call parent callback
      onRoleSelected(role)
      
      // Close modal after short delay
      setTimeout(() => {
        onClose()
      }, 500)

    } catch (error) {
      console.error('Error updating user role:', error)
      setError('Failed to save role. Please try again.')
      setSelectedRole(null)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="role-modal-overlay">
      <div className="role-modal">
        {/* Header */}
        <div className="role-modal-header">
          <h2 className="role-modal-title">
            Welcome to Bhookad! 🎉
          </h2>
          <p className="role-modal-subtitle">
            Tell us what you want to do on our platform
          </p>
          <button 
            className="role-modal-close"
            onClick={onClose}
            disabled={loading}
          >
            <X size={24} />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="role-error-message">
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* Role Options */}
        <div className="role-options">
          {roleOptions.map((role) => (
            <div
              key={role.id}
              className={`role-option ${selectedRole === role.id ? 'selected' : ''} ${loading ? 'disabled' : ''}`}
              onClick={() => !loading && handleRoleSelect(role)}
              style={{ '--role-color': role.color }}
            >
              <div className="role-option-content">
                <div className="role-icon">
                  {loading && selectedRole === role.id ? (
                    <Loader2 className="role-loading-spinner" size={32} />
                  ) : (
                    <span className="role-emoji">{role.icon}</span>
                  )}
                </div>
                <div className="role-text">
                  <h3 className="role-title">{role.title}</h3>
                  <p className="role-description">{role.description}</p>
                </div>
                <div className="role-arrow">
                  {selectedRole === role.id && loading ? (
                    <span className="role-success">✅</span>
                  ) : (
                    <span className="role-chevron">→</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="role-modal-footer">
          <p className="role-footer-text">
            Don't worry, you can change this later in your profile settings
          </p>
        </div>
      </div>
    </div>
  )
}

export default RoleSelectionModal
