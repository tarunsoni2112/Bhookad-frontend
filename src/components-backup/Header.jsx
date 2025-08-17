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
    await signOut()
    navigate('/')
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
              <h1 className="gradient-animate">Bhookad</h1>
            </Link>
          </div>

          <nav className={`nav ${isMenuOpen ? 'nav-open' : ''}`}>
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/search" className="nav-link">Search</Link>
            <a href="#how-it-works" className="nav-link">How it Works</a>
            <Link to="/test-vendor-profile" className="nav-link">Vendors</Link>
            <Link to="/test-vlogger-profile" className="nav-link">Vloggers</Link>
            <Link to="/test-vendor" className="nav-link">Promotion</Link>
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
