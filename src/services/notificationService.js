import { supabase } from '../lib/supabase'

class NotificationService {
  constructor() {
    this.listeners = new Set()
    this.subscription = null
  }

  // Get user notifications
  async getUserNotifications(userId = null, options = {}) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const targetUserId = userId || user?.id

      if (!targetUserId) {
        throw new Error('User not authenticated')
      }

      const {
        page = 1,
        limit = 20,
        unreadOnly = false
      } = options

      let query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', targetUserId)

      if (unreadOnly) {
        query = query.eq('is_read', false)
      }

      query = query
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      const { data: notifications, error, count } = await query

      if (error) {
        throw new Error(`Failed to fetch notifications: ${error.message}`)
      }

      return {
        success: true,
        notifications: notifications || [],
        totalCount: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit)
      }

    } catch (error) {
      console.error('Get notifications error:', error)
      return { success: false, error: error.message, notifications: [] }
    }
  }

  // Mark notification as read
  async markAsRead(notificationId) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data: notification, error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) {
        throw new Error(`Failed to mark notification as read: ${error.message}`)
      }

      // Notify listeners
      this.notifyListeners('notification_read', notification)

      return { success: true, notification }

    } catch (error) {
      console.error('Mark as read error:', error)
      return { success: false, error: error.message }
    }
  }

  // Mark all notifications as read
  async markAllAsRead() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data: notifications, error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false)
        .select()

      if (error) {
        throw new Error(`Failed to mark all notifications as read: ${error.message}`)
      }

      // Notify listeners
      this.notifyListeners('all_notifications_read', notifications)

      return { success: true, notifications }

    } catch (error) {
      console.error('Mark all as read error:', error)
      return { success: false, error: error.message }
    }
  }

  // Delete notification
  async deleteNotification(notificationId) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId)
        .eq('user_id', user.id)

      if (error) {
        throw new Error(`Failed to delete notification: ${error.message}`)
      }

      // Notify listeners
      this.notifyListeners('notification_deleted', { id: notificationId })

      return { success: true }

    } catch (error) {
      console.error('Delete notification error:', error)
      return { success: false, error: error.message }
    }
  }

  // Create notification (for system use)
  async createNotification(notificationData) {
    try {
      const { data: notification, error } = await supabase
        .from('notifications')
        .insert([{
          user_id: notificationData.userId,
          title: notificationData.title,
          message: notificationData.message,
          type: notificationData.type || 'info',
          action_url: notificationData.actionUrl,
          metadata: notificationData.metadata || {}
        }])
        .select()
        .single()

      if (error) {
        throw new Error(`Failed to create notification: ${error.message}`)
      }

      // Notify listeners
      this.notifyListeners('notification_created', notification)

      return { success: true, notification }

    } catch (error) {
      console.error('Create notification error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get unread count
  async getUnreadCount() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return { success: true, count: 0 }
      }

      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_read', false)

      if (error) {
        throw new Error(`Failed to get unread count: ${error.message}`)
      }

      return { success: true, count: count || 0 }

    } catch (error) {
      console.error('Get unread count error:', error)
      return { success: false, error: error.message, count: 0 }
    }
  }

  // Subscribe to real-time notifications
  async subscribeToNotifications(userId) {
    try {
      if (this.subscription) {
        this.unsubscribeFromNotifications()
      }

      this.subscription = supabase
        .channel('notifications')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${userId}`
          },
          (payload) => {
            console.log('New notification received:', payload.new)
            this.notifyListeners('new_notification', payload.new)
            this.showBrowserNotification(payload.new)
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${userId}`
          },
          (payload) => {
            console.log('Notification updated:', payload.new)
            this.notifyListeners('notification_updated', payload.new)
          }
        )
        .subscribe()

      console.log('Subscribed to real-time notifications')
      return { success: true }

    } catch (error) {
      console.error('Subscribe to notifications error:', error)
      return { success: false, error: error.message }
    }
  }

  // Unsubscribe from real-time notifications
  unsubscribeFromNotifications() {
    if (this.subscription) {
      supabase.removeChannel(this.subscription)
      this.subscription = null
      console.log('Unsubscribed from real-time notifications')
    }
  }

  // Show browser notification
  async showBrowserNotification(notification) {
    try {
      // Request permission if not granted
      if (Notification.permission === 'default') {
        await Notification.requestPermission()
      }

      if (Notification.permission === 'granted') {
        const browserNotification = new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: notification.id,
          requireInteraction: false,
          silent: false
        })

        browserNotification.onclick = () => {
          window.focus()
          if (notification.action_url) {
            window.location.href = notification.action_url
          }
          browserNotification.close()
        }

        // Auto close after 5 seconds
        setTimeout(() => {
          browserNotification.close()
        }, 5000)
      }
    } catch (error) {
      console.error('Browser notification error:', error)
    }
  }

  // Add listener for notification events
  addListener(callback) {
    this.listeners.add(callback)
    return () => this.listeners.delete(callback)
  }

  // Remove listener
  removeListener(callback) {
    this.listeners.delete(callback)
  }

  // Notify all listeners
  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data)
      } catch (error) {
        console.error('Listener error:', error)
      }
    })
  }

  // Request notification permission
  async requestPermission() {
    try {
      if ('Notification' in window) {
        const permission = await Notification.requestPermission()
        return permission === 'granted'
      }
      return false
    } catch (error) {
      console.error('Request permission error:', error)
      return false
    }
  }

  // Check if notifications are supported
  isSupported() {
    return 'Notification' in window
  }

  // Get notification permission status
  getPermissionStatus() {
    if (!this.isSupported()) {
      return 'unsupported'
    }
    return Notification.permission
  }

  // Send test notification
  async sendTestNotification(userId) {
    try {
      const testNotification = {
        userId,
        title: '🎉 Welcome to Bhookad!',
        message: 'Your account is ready. Start exploring amazing restaurants!',
        type: 'welcome',
        actionUrl: '/dashboard'
      }

      return await this.createNotification(testNotification)
    } catch (error) {
      console.error('Send test notification error:', error)
      return { success: false, error: error.message }
    }
  }

  // Cleanup
  cleanup() {
    this.unsubscribeFromNotifications()
    this.listeners.clear()
  }
}

export default new NotificationService()
