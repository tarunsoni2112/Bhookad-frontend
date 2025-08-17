import React, { useState } from 'react'
import { X, Bell, Lock, Eye, Globe, Trash2, LogOut } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import './SettingsModal.css'

const SettingsModal = ({ isOpen, onClose }) => {
  const { signOut } = useAuth()
  const [settings, setSettings] = useState({
    notifications: {
      likes: true,
      comments: true,
      follows: true,
      posts: false
    },
    privacy: {
      profileVisibility: 'public', // public, friends, private
      showEmail: false,
      showLocation: true
    },
    preferences: {
      language: 'en',
      theme: 'light'
    }
  })

  const handleNotificationChange = (type) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [type]: !prev.notifications[type]
      }
    }))
  }

  const handlePrivacyChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [key]: value
      }
    }))
  }

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      try {
        await signOut()
        onClose()
      } catch (error) {
        console.error('Error logging out:', error)
        alert('Error logging out. Please try again.')
      }
    }
  }

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      alert('Account deletion feature will be implemented soon.')
    }
  }

  if (!isOpen) return null

  return (
    <div className="settings-overlay">
      <div className="settings-modal">
        <div className="modal-header">
          <h2>Settings</h2>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>

        <div className="settings-content">
          {/* Notifications Section */}
          <div className="settings-section">
            <div className="section-header">
              <Bell size={18} />
              <h3>Notifications</h3>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span>Likes</span>
                <small>Get notified when someone likes your posts</small>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.notifications.likes}
                  onChange={() => handleNotificationChange('likes')}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span>Comments</span>
                <small>Get notified when someone comments on your posts</small>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.notifications.comments}
                  onChange={() => handleNotificationChange('comments')}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span>New Followers</span>
                <small>Get notified when someone follows you</small>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.notifications.follows}
                  onChange={() => handleNotificationChange('follows')}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>

          {/* Privacy Section */}
          <div className="settings-section">
            <div className="section-header">
              <Lock size={18} />
              <h3>Privacy</h3>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span>Profile Visibility</span>
                <small>Who can see your profile</small>
              </div>
              <select
                value={settings.privacy.profileVisibility}
                onChange={(e) => handlePrivacyChange('profileVisibility', e.target.value)}
                className="setting-select"
              >
                <option value="public">Public</option>
                <option value="friends">Friends Only</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span>Show Email</span>
                <small>Display email on your profile</small>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.privacy.showEmail}
                  onChange={() => handlePrivacyChange('showEmail', !settings.privacy.showEmail)}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span>Show Location</span>
                <small>Display location on your profile</small>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.privacy.showLocation}
                  onChange={() => handlePrivacyChange('showLocation', !settings.privacy.showLocation)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>

          {/* Account Actions */}
          <div className="settings-section">
            <div className="section-header">
              <Globe size={18} />
              <h3>Account</h3>
            </div>
            <button onClick={handleLogout} className="action-btn logout-btn">
              <LogOut size={16} />
              Logout
            </button>
            <button onClick={handleDeleteAccount} className="action-btn delete-btn">
              <Trash2 size={16} />
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsModal
