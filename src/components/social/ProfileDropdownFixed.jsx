import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, BarChart3, Settings, LogOut, Crown } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const ProfileDropdownFixed = () => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)
  const { user, userProfile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false)
    }
  }

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handleDashboard = () => {
    const role = userProfile?.role || 'user'
    if (role === 'vendor') {
      navigate('/bite/vendor-dashboard')
    } else if (role === 'vlogger') {
      navigate('/bite/vlogger-dashboard')
    } else {
      navigate('/bite/user-dashboard')
    }
    setIsOpen(false)
  }

  const handleProfile = () => {
    navigate(`/bite/profile/${user?.id}`)
    setIsOpen(false)
  }

  const handleSubscription = () => {
    navigate('/bite/subscription')
    setIsOpen(false)
  }

  const getRoleBadge = (role) => {
    const badges = {
      vendor: { icon: '🏪', label: 'Vendor', color: '#FF6B35' },
      vlogger: { icon: '🎥', label: 'Vlogger', color: '#f7931e' },
      user: { icon: '👤', label: 'User', color: '#6b7280' }
    }
    return badges[role] || badges.user
  }

  const roleBadge = getRoleBadge(userProfile?.role)

  if (!user) return null

  // Inline styles to force correct positioning
  const containerStyle = {
    position: 'relative',
    display: 'inline-block',
    height: '40px',
    width: '40px'
  }

  const triggerStyle = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '50%',
    transition: 'all 0.2s ease',
    width: '40px',
    height: '40px',
    margin: '0',
    boxSizing: 'border-box'
  }

  const triggerHoverStyle = {
    ...triggerStyle,
    background: '#f5f5f5',
    transform: 'scale(1.05)'
  }

  const avatarStyle = {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid #dbdbdb',
    display: 'block'
  }

  const badgeStyle = {
    position: 'absolute',
    bottom: '0px',
    right: '0px',
    width: '16px',
    height: '16px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.6rem',
    border: '2px solid white',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
    backgroundColor: roleBadge.color
  }

  const dropdownStyle = {
    position: 'absolute',
    top: 'calc(100% + 0.5rem)',
    right: '0',
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
    border: '1px solid #dbdbdb',
    minWidth: '240px',
    zIndex: 1000,
    animation: 'dropdownFadeIn 0.2s ease-out',
    overflow: 'hidden'
  }

  return (
    <div style={containerStyle} ref={dropdownRef}>
      <button 
        style={isOpen ? triggerHoverStyle : triggerStyle}
        onClick={() => setIsOpen(!isOpen)}
        title={userProfile?.name || 'User Profile'}
        onMouseEnter={(e) => {
          if (!isOpen) {
            Object.assign(e.target.style, triggerHoverStyle)
          }
        }}
        onMouseLeave={(e) => {
          if (!isOpen) {
            Object.assign(e.target.style, triggerStyle)
          }
        }}
      >
        <img 
          src={userProfile?.avatar_url || 'https://via.placeholder.com/32'} 
          alt={userProfile?.name || 'User'}
          style={avatarStyle}
        />
        <div style={badgeStyle}>
          {roleBadge.icon}
        </div>
      </button>

      {isOpen && (
        <div style={dropdownStyle}>
          {/* User Info */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '1rem',
            background: 'rgba(255, 107, 53, 0.05)',
            borderBottom: '1px solid #e5e7eb'
          }}>
            <img 
              src={userProfile?.avatar_url || 'https://via.placeholder.com/40'} 
              alt={userProfile?.name || 'User'}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                objectFit: 'cover'
              }}
            />
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.95rem', fontWeight: '600' }}>
                {userProfile?.name || 'User'}
              </h4>
              <div style={{ color: roleBadge.color, fontSize: '0.8rem', fontWeight: '500' }}>
                {roleBadge.icon} {roleBadge.label}
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div style={{ padding: '0.5rem 0' }}>
            <button
              onClick={handleProfile}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.9rem',
                color: '#333'
              }}
            >
              <User size={18} />
              View Profile
            </button>

            <button
              onClick={handleDashboard}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.9rem',
                color: '#333'
              }}
            >
              <BarChart3 size={18} />
              Dashboard
            </button>

            <button
              onClick={handleSubscription}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.9rem',
                color: '#333'
              }}
            >
              <Crown size={18} />
              Subscription
            </button>

            <hr style={{ margin: '0.5rem 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />

            <button
              onClick={handleLogout}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.9rem',
                color: '#ef4444'
              }}
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes dropdownFadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}

export default ProfileDropdownFixed
