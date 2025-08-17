import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Home, Search, Plus, Heart, User, Bell, MessageCircle, TrendingUp, Star, Calendar, LogOut, Settings, ChevronDown, BarChart3, MapPin } from 'lucide-react'
import Dock from '../ui/Dock'

import { useAuth } from '../../contexts/AuthContext'
import { useNotifications } from '../../hooks/useNotifications'
import './BiteLayoutNew.css'

// Add create menu styles
const createMenuStyles = `
  .create-menu-backdrop {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
  }
  
  .create-menu-content {
    position: relative;
    background: white;
    border-radius: 20px;
    padding: 24px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
    max-width: 320px;
    width: 90%;
    animation: createMenuSlideUp 0.3s ease-out;
  }
  
  .create-menu-content h3 {
    margin: 0 0 20px 0;
    font-size: 20px;
    font-weight: 700;
    color: #262626;
    text-align: center;
  }
  
  .create-options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  
  .create-option {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 20px 16px;
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    border: 1px solid #dee2e6;
    border-radius: 16px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 14px;
    font-weight: 600;
    color: #495057;
  }
  
  .create-option:hover {
    background: linear-gradient(135deg, #FF6B35 0%, #F7931E 100%);
    color: white;
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 8px 25px rgba(255, 107, 53, 0.3);
  }
  
  .create-icon {
    font-size: 24px;
    margin-bottom: 4px;
  }
  
  @keyframes createMenuSlideUp {
    from {
      opacity: 0;
      transform: translateY(20px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
`;

// Inject styles
if (!document.getElementById('create-menu-styles')) {
  const styleSheet = document.createElement('style');
  styleSheet.id = 'create-menu-styles';
  styleSheet.textContent = createMenuStyles;
  document.head.appendChild(styleSheet);
}

const BiteLayout = ({ children, currentPage = 'home' }) => {
  const navigate = useNavigate()
  const { user, userProfile, signOut } = useAuth()
  const { unreadCount } = useNotifications()
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const dropdownRef = useRef(null)

  // Debug: Log user data for profile testing
  console.log('🔥 PROFILE DEBUG - Current User:', user?.id, user?.email)
  console.log('🔥 PROFILE DEBUG - User Profile:', userProfile?.name, userProfile?.avatar_url)
  console.log('🔥 PROFILE DEBUG - Full userProfile object:', userProfile)
  console.log('🔥 DROPDOWN DEBUG - showProfileDropdown state:', showProfileDropdown)

  // Handle logout
  const handleLogout = async () => {
    try {
      await signOut()
      setShowProfileDropdown(false)
      navigate('/')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Mock data for top vendors with proper fallback images
  const topVendors = [
    {
      id: 1,
      name: 'Sharma Ji Chaat',
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=40&h=40&fit=crop&crop=face',
      fallback: '🏪',
      specialty: 'Street Food'
    },
    {
      id: 2,
      name: 'Delhi Momos Corner',
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=40&h=40&fit=crop&crop=face',
      fallback: '🥟',
      specialty: 'Momos'
    },
    {
      id: 3,
      name: 'Punjabi Dhaba',
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=40&h=40&fit=crop&crop=face',
      fallback: '🍛',
      specialty: 'North Indian'
    },
    {
      id: 4,
      name: 'South Indian Express',
      rating: 4.6,
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=40&h=40&fit=crop&crop=face',
      fallback: '🥥',
      specialty: 'South Indian'
    }
  ]

  // Mock data for top vloggers with proper fallback images
  const topVloggers = [
    {
      id: 1,
      name: 'Food Explorer',
      followers: '12.5K',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face',
      fallback: '👨‍🍳',
      verified: true
    },
    {
      id: 2,
      name: 'Delhi Foodie',
      followers: '8.2K',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face',
      fallback: '👩‍🍳',
      verified: true
    },
    {
      id: 3,
      name: 'Street Food Hunter',
      followers: '15.1K',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
      fallback: '🕵️‍♂️',
      verified: false
    },
    {
      id: 4,
      name: 'Taste Tester',
      followers: '6.8K',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face',
      fallback: '👩‍🔬',
      verified: true
    }
  ]

  // Trending hashtags
  const trendingHashtags = [
    { tag: '#streetfood', posts: '2.1K' },
    { tag: '#momos', posts: '1.8K' },
    { tag: '#chaat', posts: '1.5K' },
    { tag: '#delhi', posts: '3.2K' },
    { tag: '#foodie', posts: '4.1K' }
  ]

  // Dock navigation items
  const dockItems = [
    {
      icon: <Home size={20} />,
      label: 'Home',
      onClick: () => navigate('/bite'),
      active: currentPage === 'home'
    },
    {
      icon: <Search size={20} />,
      label: 'Search',
      onClick: () => navigate('/bite/search'),
      active: currentPage === 'search'
    },
    {
      icon: <Plus size={20} />,
      label: 'Create',
      onClick: () => {
        // Show create options menu
        const createMenu = document.createElement('div');
        createMenu.className = 'create-menu-popup';
        createMenu.innerHTML = `
          <div class="create-menu-backdrop" onclick="this.parentElement.remove()"></div>
          <div class="create-menu-content">
            <h3>Create Content</h3>
            <div class="create-options">
              <button class="create-option" onclick="window.location.href='/bite/create'">
                <span class="create-icon">📝</span>
                <span>Regular Post</span>
              </button>
              <button class="create-option" onclick="window.open('/ai-content-generator', '_blank')">
                <span class="create-icon">🤖</span>
                <span>AI Content</span>
              </button>
              <button class="create-option" onclick="alert('AI Video coming soon!')">
                <span class="create-icon">🎥</span>
                <span>AI Video</span>
              </button>
              <button class="create-option" onclick="alert('Bulk generation coming soon!')">
                <span class="create-icon">⚡</span>
                <span>Bulk Generate</span>
              </button>
            </div>
          </div>
        `;
        
        // Add styles
        createMenu.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
        `;
        
        document.body.appendChild(createMenu);
      },
      active: currentPage === 'create'
    },
    {
      icon: <MapPin size={20} />,
      label: 'Nearby',
      onClick: () => navigate('/bite/nearby'),
      active: currentPage === 'nearby'
    },
    {
      icon: <Heart size={20} />,
      label: 'Activity',
      onClick: () => navigate('/bite/activity'),
      active: currentPage === 'activity'
    },
    {
      icon: <User size={20} />,
      label: 'Profile',
      onClick: () => navigate(`/bite/profile/${user?.id}`),
      active: currentPage === 'profile'
    }
  ]

  return (
    <div className="bite-layout">
      {/* Full Page Food SVG Background Pattern */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.25,
        overflow: 'hidden',
        animation: 'gentleZoom 60s ease-in-out infinite'
      }}>
        {/* Generate Asymmetric SVG pattern with individual animations */}
        {Array.from({ length: 120 }, (_, i) => {
          const icons = [
            // Coffee SVG
            <svg key={`coffee-${i}`} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fd9b12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 2v2"/>
              <path d="M14 2v2"/>
              <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>
              <path d="M6 2v2"/>
            </svg>,
            // Pizza SVG
            <svg key={`pizza-${i}`} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fd9b12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 11h.01"/>
              <path d="M11 15h.01"/>
              <path d="M16 16h.01"/>
              <path d="m2 16 20 6-6-20A20 20 0 0 0 2 16"/>
              <path d="M5.71 17.11a17.04 17.04 0 0 1 11.4-11.4"/>
            </svg>,
            // Hamburger SVG
            <svg key={`burger-${i}`} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fd9b12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16H4a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4h-4.25"/>
              <path d="M5 12a2 2 0 0 1-2-2 9 7 0 0 1 18 0 2 2 0 0 1-2 2"/>
              <path d="M5 16a2 2 0 0 0-2 2 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 2 2 0 0 0-2-2q0 0 0 0"/>
            </svg>,
            // Cake SVG
            <svg key={`cake-${i}`} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fd9b12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/>
              <path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/>
              <path d="M2 21h20"/>
              <path d="M7 8v3"/>
              <path d="M12 8v3"/>
              <path d="M17 8v3"/>
            </svg>
          ];

          const randomIcon = icons[i % icons.length];

          // Asymmetric random positioning
          const baseX = (i % 12) * 8.33; // 12 icons per row base
          const baseY = Math.floor(i / 12) * 12; // 10 rows base

          // Add random offset for asymmetric look
          const randomOffsetX = (Math.sin(i * 0.5) * 3) + (Math.cos(i * 0.3) * 2);
          const randomOffsetY = (Math.cos(i * 0.7) * 2) + (Math.sin(i * 0.4) * 3);

          const x = Math.max(2, Math.min(98, baseX + randomOffsetX));
          const y = Math.max(2, Math.min(98, baseY + randomOffsetY));

          // Individual animation delays and durations
          const animationDelay = (i * 0.5) % 20;
          const animationDuration = 15 + (i % 10);

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                transform: `translate(-50%, -50%)`,
                animation: `floatLoop ${animationDuration}s ease-in-out infinite`,
                animationDelay: `${animationDelay}s`
              }}
            >
              {randomIcon}
            </div>
          );
        })}
      </div>
      {/* Top Header */}
      <header className="bite-header">
        <div className="bite-header-content">
          {/* Logo Section */}
          <div className="bite-logo" onClick={() => navigate('/')}>
            <div className="logo-icon">🍛</div>
            <div className="logo-text">
              <h1 className="brand-name">Bhookad</h1>
              <span className="bite-tagline">Bite</span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bite-search-bar">
            <input
              type="text"
              placeholder="Search food, vendors, vloggers..."
              className="search-input"
            />
            <button className="search-btn">
              <Search size={18} />
            </button>
          </div>

          {/* Header Actions */}
          <div className="bite-header-actions">
            <button
              className="bite-header-btn"
              onClick={() => navigate('/bite/messages')}
              title="Messages"
            >
              <MessageCircle size={20} />
            </button>
            <button
              className="bite-header-btn notification-btn"
              onClick={() => navigate('/bite/activity')}
              title="Notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </button>

            {/* Show Login button if no user */}
            {!user && (
              <button
                className="bite-header-btn"
                onClick={() => navigate('/login')}
                title="Login"
                style={{
                  background: 'linear-gradient(45deg, #FF6B35, #F7931E)',
                  color: 'white',
                  fontWeight: '600',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  marginLeft: '8px'
                }}
              >
                🔑 Login
              </button>
            )}

            {/* User Profile Section with Dropdown - Only show if user exists */}
            {user && (
            <div
              ref={dropdownRef}
              className="user-profile-section"
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  transition: 'all 0.2s ease',
                  border: '1px solid transparent'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#f8f9fa'
                  e.target.style.borderColor = '#FF6B35'
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent'
                  e.target.style.borderColor = 'transparent'
                }}
              >
              {/* Profile Image */}
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f0f0f0',
                border: '2px solid #FF6B35'
              }}>
                {userProfile?.avatar_url ? (
                  <img
                    src={userProfile.avatar_url}
                    alt={userProfile?.name || user?.email}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'flex'
                    }}
                  />
                ) : null}
                <div style={{
                  display: userProfile?.avatar_url ? 'none' : 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  height: '100%',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#FF6B35',
                  backgroundColor: '#fff3f0'
                }}>
                  {userProfile?.name ? userProfile.name.charAt(0).toUpperCase() :
                   user?.email ? user.email.charAt(0).toUpperCase() : '👤'}
                </div>
              </div>

              {/* Username */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start'
              }}>
                <span style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#262626',
                  lineHeight: '1.2'
                }}>
                  {userProfile?.name || user?.email?.split('@')[0] || 'User'}
                </span>
                <span style={{
                  fontSize: '12px',
                  color: '#8e8e8e',
                  lineHeight: '1.2'
                }}>
                  Online
                </span>
              </div>

              {/* Logout Button Only */}
              <button
                onClick={async () => {
                  console.log('🔴 Logout button clicked!')

                  try {
                    // Call the signOut function to properly clear AuthContext
                    await signOut()
                    console.log('✅ SignOut completed')
                  } catch (error) {
                    console.log('SignOut error (ignored):', error)
                  }

                  // Force clear everything
                  localStorage.clear()
                  sessionStorage.clear()

                  console.log('🔄 Redirecting to homepage...')

                  // Force redirect to homepage with page reload
                  window.location.replace('http://localhost:8000/')
                }}
                className="logout-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 12px',
                  backgroundColor: '#fff5f5',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '500',
                  color: '#dc2626',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  marginLeft: '12px'
                }}
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>


            </div>
            )}

          </div>
        </div>
      </header>

      {/* Main Content - 3 Column Layout */}
      <main className="bite-main">
        {/* Left Sidebar */}
        <aside className="bite-left-sidebar">
          {/* Top Vendors */}
          <div className="sidebar-section">
            <h3 className="sidebar-title">
              <Star className="sidebar-icon" size={18} />
              Top Vendors
            </h3>
            <div className="vendor-list">
              {topVendors.map(vendor => (
                <div
                  key={vendor.id}
                  className="vendor-item"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: '1px solid transparent'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#f8f9fa'
                    e.target.style.borderColor = '#FF6B35'
                    e.target.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent'
                    e.target.style.borderColor = 'transparent'
                    e.target.style.transform = 'translateY(0)'
                  }}
                >
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#f0f0f0',
                    fontSize: '20px'
                  }}>
                    <img
                      src={vendor.image}
                      alt={vendor.name}
                      className="vendor-avatar"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.nextSibling.style.display = 'block'
                      }}
                    />
                    <span style={{ display: 'none' }}>{vendor.fallback}</span>
                  </div>
                  <div className="vendor-info" style={{ flex: 1 }}>
                    <h4 className="vendor-name" style={{
                      margin: 0,
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#262626',
                      marginBottom: '4px'
                    }}>{vendor.name}</h4>
                    <p className="vendor-specialty" style={{
                      margin: 0,
                      fontSize: '12px',
                      color: '#8e8e8e',
                      marginBottom: '4px'
                    }}>{vendor.specialty}</p>
                    <div className="vendor-rating" style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <Star size={12} fill="#FF6B35" color="#FF6B35" />
                      <span style={{ fontSize: '12px', fontWeight: '500', color: '#FF6B35' }}>
                        {vendor.rating}
                      </span>
                    </div>
                  </div>
                  <button style={{
                    background: 'linear-gradient(45deg, #FF6B35, #F7931E)',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '10px',
                    fontWeight: '600',
                    padding: '6px 12px',
                    cursor: 'pointer',
                    transition: 'transform 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                  onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Top Vloggers */}
          <div className="sidebar-section">
            <h3 className="sidebar-title">
              <TrendingUp className="sidebar-icon" size={18} />
              Top Vloggers
            </h3>
            <div className="vlogger-list">
              {topVloggers.map(vlogger => (
                <div key={vlogger.id} className="vlogger-item">
                  <img src={vlogger.image} alt={vlogger.name} className="vlogger-avatar" />
                  <div className="vlogger-info">
                    <h4 className="vlogger-name">
                      {vlogger.name}
                      {vlogger.verified && <span className="verified-badge">✓</span>}
                    </h4>
                    <p className="vlogger-followers">{vlogger.followers} followers</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Center Feed */}
        <div className="bite-center-feed">
          {children}
        </div>

        {/* Right Sidebar */}
        <aside className="bite-right-sidebar">
          {/* Trending Hashtags */}
          <div className="sidebar-section">
            <h3 className="sidebar-title">
              <TrendingUp className="sidebar-icon" size={18} />
              Trending Hashtags
            </h3>
            <div className="hashtag-list">
              {trendingHashtags.map((item, index) => (
                <div
                  key={index}
                  className="hashtag-item"
                  onClick={() => {
                    console.log('Filter by hashtag:', item.tag)
                    // TODO: Implement hashtag filtering
                  }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)',
                    border: '1px solid #e9ecef',
                    marginBottom: '8px'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)'
                    e.target.style.transform = 'translateY(-2px) scale(1.02)'
                    e.target.style.boxShadow = '0 8px 25px rgba(255, 107, 53, 0.3)'
                    const hashtag = e.target.querySelector('.hashtag')
                    const count = e.target.querySelector('.hashtag-count')
                    if (hashtag) hashtag.style.color = 'white'
                    if (count) count.style.color = 'rgba(255, 255, 255, 0.9)'
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)'
                    e.target.style.transform = 'translateY(0) scale(1)'
                    e.target.style.boxShadow = 'none'
                    const hashtag = e.target.querySelector('.hashtag')
                    const count = e.target.querySelector('.hashtag-count')
                    if (hashtag) hashtag.style.color = '#FF6B35'
                    if (count) count.style.color = '#8e8e8e'
                  }}
                >
                  <span
                    className="hashtag"
                    style={{
                      fontWeight: '600',
                      fontSize: '14px',
                      color: '#FF6B35',
                      transition: 'color 0.3s ease'
                    }}
                  >
                    {item.tag}
                  </span>
                  <span
                    className="hashtag-count"
                    style={{
                      fontSize: '12px',
                      color: '#8e8e8e',
                      fontWeight: '500',
                      transition: 'color 0.3s ease'
                    }}
                  >
                    {item.posts} posts
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="sidebar-section">
            <h3 className="sidebar-title">
              <Calendar className="sidebar-icon" size={18} />
              Food Events
            </h3>
            <div className="events-list">
              <div className="event-item">
                <div className="event-date">
                  <span className="event-day">25</span>
                  <span className="event-month">Jul</span>
                </div>
                <div className="event-info">
                  <h4 className="event-name">Street Food Festival</h4>
                  <p className="event-location">CP, Delhi</p>
                </div>
              </div>
              <div className="event-item">
                <div className="event-date">
                  <span className="event-day">28</span>
                  <span className="event-month">Jul</span>
                </div>
                <div className="event-info">
                  <h4 className="event-name">Food Truck Rally</h4>
                  <p className="event-location">Gurgaon</p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Bottom Dock Navigation */}
      <div className="bite-dock-container">
        <Dock
          items={dockItems}
          panelHeight={68}
          baseItemSize={50}
          magnification={70}
          spring={{ mass: 0.03, stiffness: 400, damping: 18 }} // Super fast animation
          distance={120} // Quick response distance
        />
      </div>
    </div>
  )
}

export default BiteLayout
