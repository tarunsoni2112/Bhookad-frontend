import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Check, Trash2, RefreshCw } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import { useNotifications } from '../hooks/useNotifications'
import './BiteActivity.css'

const BiteActivity = () => {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all') // all, unread, read
  
  const {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getNotificationIcon,
    formatTimeAgo,
    refreshNotifications
  } = useNotifications()

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread') return !notification.is_read
    if (filter === 'read') return notification.is_read
    return true
  })

  const handleNotificationClick = async (notification) => {
    // Mark as read if unread
    if (!notification.is_read) {
      await markAsRead(notification.id)
    }

    // Navigate based on notification type
    const data = notification.data
    switch (notification.type) {
      case 'like':
      case 'comment':
        if (data?.post_id) {
          navigate(`/bite`) // Navigate to feed, could scroll to specific post
        }
        break
      case 'follow':
        if (notification.from_user_id) {
          navigate(`/bite/profile/${notification.from_user_id}`)
        }
        break
      case 'collaboration':
        // Navigate to collaboration page (implement later)
        break
      case 'subscription':
        navigate('/bite/subscription')
        break
      default:
        break
    }
  }

  const getNotificationColor = (type) => {
    const colors = {
      like: '#ef4444',
      comment: '#3b82f6',
      follow: '#10b981',
      mention: '#f59e0b',
      collaboration: '#8b5cf6',
      subscription: '#FF6B35'
    }
    return colors[type] || '#6b7280'
  }

  if (loading) {
    return (
      <BiteLayout currentPage="activity">
        <div className="activity-loading">
          <div className="loading-spinner"></div>
          <p>Loading notifications...</p>
        </div>
      </BiteLayout>
    )
  }

  return (
    <BiteLayout currentPage="activity">
      <div className="bite-activity">
        {/* Activity Header */}
        <div className="activity-header">
          <div className="header-title">
            <Bell size={24} />
            <h1>Activity</h1>
            {unreadCount > 0 && (
              <span className="unread-badge">{unreadCount}</span>
            )}
          </div>
          
          <div className="header-actions">
            <button 
              className="refresh-btn"
              onClick={refreshNotifications}
              disabled={loading}
            >
              <RefreshCw size={18} />
            </button>
            
            {unreadCount > 0 && (
              <button 
                className="mark-all-btn"
                onClick={markAllAsRead}
              >
                <Check size={18} />
                Mark all read
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="activity-filters">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({notifications.length})
          </button>
          <button 
            className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
          >
            Unread ({unreadCount})
          </button>
          <button 
            className={`filter-btn ${filter === 'read' ? 'active' : ''}`}
            onClick={() => setFilter('read')}
          >
            Read ({notifications.length - unreadCount})
          </button>
        </div>

        {/* Notifications List */}
        <div className="notifications-list">
          {error && (
            <div className="error-message">
              <p>⚠️ {error}</p>
              <button onClick={refreshNotifications}>Retry</button>
            </div>
          )}

          {filteredNotifications.length === 0 ? (
            <div className="no-notifications">
              <Bell size={48} />
              <h3>No notifications</h3>
              <p>
                {filter === 'unread' 
                  ? "You're all caught up! No unread notifications."
                  : filter === 'read'
                  ? "No read notifications yet."
                  : "You'll see your activity notifications here."
                }
              </p>
            </div>
          ) : (
            filteredNotifications.map(notification => (
              <div 
                key={notification.id}
                className={`notification-item ${!notification.is_read ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="notification-content">
                  {/* User Avatar */}
                  <div className="notification-avatar">
                    {notification.from_users?.avatar_url ? (
                      <img 
                        src={notification.from_users.avatar_url} 
                        alt={notification.from_users.name}
                      />
                    ) : (
                      <div className="avatar-placeholder">
                        {notification.from_users?.name?.charAt(0) || '?'}
                      </div>
                    )}
                    
                    {/* Notification Type Icon */}
                    <div 
                      className="notification-type-icon"
                      style={{ backgroundColor: getNotificationColor(notification.type) }}
                    >
                      {getNotificationIcon(notification.type)}
                    </div>
                  </div>

                  {/* Notification Text */}
                  <div className="notification-text">
                    <div className="notification-title">
                      {notification.title}
                    </div>
                    <div className="notification-message">
                      {notification.message}
                    </div>
                    <div className="notification-time">
                      {formatTimeAgo(notification.created_at)}
                    </div>
                  </div>

                  {/* Unread Indicator */}
                  {!notification.is_read && (
                    <div className="unread-indicator"></div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="notification-actions">
                  {!notification.is_read && (
                    <button
                      className="mark-read-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        markAsRead(notification.id)
                      }}
                      title="Mark as read"
                    >
                      <Check size={16} />
                    </button>
                  )}
                  
                  <button
                    className="delete-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteNotification(notification.id)
                    }}
                    title="Delete notification"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Load More */}
        {filteredNotifications.length >= 50 && (
          <div className="load-more">
            <button className="load-more-btn">
              Load More Notifications
            </button>
          </div>
        )}
      </div>
    </BiteLayout>
  )
}

export default BiteActivity
