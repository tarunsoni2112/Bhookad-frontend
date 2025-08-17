import React, { useState, useEffect } from 'react'
import { Menu, X, User } from 'lucide-react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
// import NotificationCenter from './notifications/NotificationCenter'
import './Header.css'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false)

  // Get hooks first
  const { user, userProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Handle cross-page navigation with hash links, but ignore Supabase auth tokens
  useEffect(() => {
    if (location.hash && !location.hash.startsWith('#access_token=')) {
      try {
        const element = document.querySelector(location.hash)
        if (element) {
          setTimeout(() => {
            element.scrollIntoView({ behavior: 'smooth' })
          }, 100)
        }
      } catch (e) {
        console.error('Failed to scroll to element for hash:', location.hash, e)
      }
    }
  }, [location])

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMenuOpen && !event.target.closest('.header')) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [isMenuOpen])

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false)
  }, [location.pathname])

  const handleSignOut = async () => {
    console.log('Signing out...')
    try {
      await signOut()
      console.log('Sign out successful')
      // Clear any cached data
      window.location.href = '/' // Force full page reload
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  const getDashboardLink = () => {
    if (!userProfile?.role) return '/select-role'
    return userProfile.role === 'vendor' ? '/vendor/dashboard' : '/vlogger/dashboard'
  }

  return (
    <header className="header slide-in-up">
      <div className="container">
        <div className="header-content">
          <div className="logo fade-in">
            <Link to="/" className="hover-scale">
              <h1>Bhookad</h1>
            </Link>
          </div>

          <nav className={`nav ${isMenuOpen ? 'nav-open' : ''}`}>
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/#how-it-works" className="nav-link">How It Works</Link>
            <Link to="/promotion-wall" className="nav-link">Promotion Wall</Link>
            <Link to="/#contact" className="nav-link">Contact Us</Link>
          </nav>

          <div className="header-actions fade-in-delay-1">
            {/* {user && <NotificationCenter />} */}
            {user ? (
              <div className="user-menu">
                <Link to={getDashboardLink()} className="user-profile hover-scale">
                  <User size={20} />
                  <span>{userProfile?.full_name || 'Dashboard'}</span>
                </Link>
                <button className="btn-secondary btn-animate hover-lift" onClick={handleSignOut}>
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-secondary btn-animate hover-lift">Login</Link>
                <Link to="/register" className="btn-primary btn-animate hover-lift">Sign Up</Link>
              </>
            )}
          </div>

          <button
            className="mobile-menu-btn"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
