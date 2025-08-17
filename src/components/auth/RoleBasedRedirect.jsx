import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import RoleSelectionModal from './RoleSelectionModal'

const RoleBasedRedirect = ({ children }) => {
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    console.log('RoleBasedRedirect - User:', user, 'UserProfile:', userProfile)

    if (user && userProfile !== null) {
      checkUserRole()
    } else if (user && userProfile === null) {
      // Still loading profile - add timeout to prevent infinite loading
      setIsChecking(true)
      const timeout = setTimeout(() => {
        console.log('Profile loading timeout - showing role selection')
        setShowRoleModal(true)
        setIsChecking(false)
      }, 3000) // 3 second timeout

      return () => clearTimeout(timeout)
    } else {
      // No user logged in
      setIsChecking(false)
    }
  }, [user, userProfile])

  const checkUserRole = () => {
    setIsChecking(true)

    // Check if user has a role assigned
    if (userProfile && userProfile.role) {
      // User has role, redirect to appropriate dashboard
      redirectToRoleDashboard(userProfile.role)
    } else if (userProfile) {
      // User exists but no role assigned, show role selection
      setShowRoleModal(true)
    }
    
    setIsChecking(false)
  }

  const redirectToRoleDashboard = (role) => {
    switch (role) {
      case 'vendor':
        navigate('/vendor/dashboard')
        break
      case 'vlogger':
        navigate('/vlogger/dashboard')
        break
      case 'user':
        navigate('/')
        break
      default:
        // Unknown role, show role selection
        setShowRoleModal(true)
    }
  }

  const handleRoleSelected = (selectedRole) => {
    // Role has been saved to database, redirect
    redirectToRoleDashboard(selectedRole.id)
  }

  const handleModalClose = () => {
    // User closed modal without selecting, redirect to home
    setShowRoleModal(false)
    navigate('/')
  }

  // Show loading while checking
  if (isChecking) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FCA5A5, #FDE68A)',
        color: '#333'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid rgba(255, 107, 53, 0.3)',
            borderTop: '4px solid #FF6B35',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <p style={{ fontSize: '1.1rem', fontWeight: '600' }}>
            Setting up your Bhookad experience...
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      {children}
      <RoleSelectionModal
        isOpen={showRoleModal}
        onClose={handleModalClose}
        onRoleSelected={handleRoleSelected}
      />
    </>
  )
}

export default RoleBasedRedirect
