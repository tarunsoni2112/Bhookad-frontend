import React, { useState, useEffect, useRef } from 'react'
import { 
  Bell, 
  X, 
  Check, 
  CheckCheck, 
  Trash2, 
  Settings,
  Circle,
  ExternalLink,
  Clock,
  Star,
  DollarSign,
  MessageSquare,
  Users
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import notificationService from '../../services/notificationService'
import './Notifications.css'

const NotificationCenter = () => {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const dropdownRef = useRef(null)

  useEffect(() => {
    if (user) {
      loadNotifications()
      loadUnreadCount()
      subscribeToRealTime()
    }

    return () => {
      notificationService.cleanup()
    }
  }, [user])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const loadNotifications = async (pageNum = 1) => {
    try {
      setLoading(true)
      const result = await notificationService.getUserNotifications(null, {
        page: pageNum,
        limit: 20
      })

      if (result.success) {
        if (pageNum === 1) {
          setNotifications(result.notifications)
        } else {
          setNotifications(prev => [...prev, ...result.notifications])
        }
        setHasMore(pageNum < result.totalPages)
        setPage(pageNum)
      }
    } catch (error) {
      console.error('Load notifications error:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUnreadCount = async () => {
    try {
      const result = await notificationService.getUnreadCount()
      if (result.success) {
        setUnreadCount(result.count)
      }
    } catch (error) {
      console.error('Load unread count error:', error)
    }
  }

  const subscribeToRealTime = async () => {
    if (!user) return

    // Subscribe to real-time notifications
    await notificationService.subscribeToNotifications(user.id)

    // Add listener for notification events
    const removeListener = notificationService.addListener((event, data) => {
      switch (event) {
        case 'new_notification':
          setNotifications(prev => [data, ...prev])
          setUnreadCount(prev => prev + 1)
          break
        case 'notification_read':
          setNotifications(prev => 
            prev.map(n => n.id === data.id ? { ...n, is_read: true } : n)
          )
          setUnreadCount(prev => Math.max(0, prev - 1))
          break
        case 'all_notifications_read':
          setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
          setUnreadCount(0)
          break
        case 'notification_deleted':
          setNotifications(prev => prev.filter(n => n.id !== data.id))
          break
      }
    })

    return removeListener
  }

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId)
    } catch (error) {
      console.error('Mark as read error:', error)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead()
    } catch (error) {
      console.error('Mark all as read error:', error)
    }
  }

  const handleDelete = async (notificationId) => {
    try {
      await notificationService.deleteNotification(notificationId)
    } catch (error) {
      console.error('Delete notification error:', error)
    }
  }

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      await handleMarkAsRead(notification.id)
    }

    if (notification.action_url) {
      window.location.href = notification.action_url
    }
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'payment':
        return <DollarSign size={16} className="text-green-500" />
      case 'review':
        return <Star size={16} className="text-yellow-500" />
      case 'collaboration':
        return <Users size={16} className="text-blue-500" />
      case 'content_review':
      case 'content_status':
        return <MessageSquare size={16} className="text-purple-500" />
      default:
        return <Bell size={16} className="text-gray-500" />
    }
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now - date) / (1000 * 60))

    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  }

  const loadMore = () => {
    if (!loading && hasMore) {
      loadNotifications(page + 1)
    }
  }

  return (
    <div className="notification-center" ref={dropdownRef}>
      <button 
        className="notification-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            <div className="header-actions">
              {unreadCount > 0 && (
                <button 
                  className="mark-all-read"
                  onClick={handleMarkAllAsRead}
                  title="Mark all as read"
                >
                  <CheckCheck size={16} />
                </button>
              )}
              <button 
                className="settings-btn"
                title="Notification settings"
              >
                <Settings size={16} />
              </button>
            </div>
          </div>

          <div className="notifications-list">
            {loading && notifications.length === 0 ? (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <p>Loading notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="empty-state">
                <Bell size={48} />
                <h4>No notifications yet</h4>
                <p>We'll notify you when something important happens</p>
              </div>
            ) : (
              <>
                {notifications.map(notification => (
                  <div 
                    key={notification.id}
                    className={`notification-item ${!notification.is_read ? 'unread' : ''}`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="notification-icon">
                      {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="notification-content">
                      <div className="notification-title">
                        {notification.title}
                        {!notification.is_read && (
                          <Circle size={6} className="unread-dot" fill="currentColor" />
                        )}
                      </div>
                      <div className="notification-message">
                        {notification.message}
                      </div>
                      <div className="notification-time">
                        <Clock size={12} />
                        {formatTime(notification.created_at)}
                      </div>
                    </div>

                    <div className="notification-actions">
                      {!notification.is_read && (
                        <button 
                          className="mark-read-btn"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMarkAsRead(notification.id)
                          }}
                          title="Mark as read"
                        >
                          <Check size={14} />
                        </button>
                      )}
                      
                      {notification.action_url && (
                        <button 
                          className="external-link-btn"
                          title="Open link"
                        >
                          <ExternalLink size={14} />
                        </button>
                      )}
                      
                      <button 
                        className="delete-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(notification.id)
                        }}
                        title="Delete notification"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}

                {hasMore && (
                  <button 
                    className="load-more-btn"
                    onClick={loadMore}
                    disabled={loading}
                  >
                    {loading ? 'Loading...' : 'Load More'}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationCenter
