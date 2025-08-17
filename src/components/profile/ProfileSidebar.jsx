import React, { useState, useEffect } from 'react'
import { MapPin, Heart, Users, Clock } from 'lucide-react'
import './ProfileSidebar.css'

const ProfileSidebar = ({ currentUser }) => {
  const [friendSuggestions, setFriendSuggestions] = useState([])
  const [recentProfiles, setRecentProfiles] = useState([])

  // Mock data for now - will connect to backend later
  useEffect(() => {
    // Friend suggestions
    setFriendSuggestions([
      { id: 1, name: 'Rahul Sharma', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face', mutualFriends: 3 },
      { id: 2, name: 'Priya Singh', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=50&h=50&fit=crop&crop=face', mutualFriends: 5 },
      { id: 3, name: 'Amit Kumar', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face', mutualFriends: 2 },
      { id: 4, name: 'Sneha Patel', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face', mutualFriends: 4 }
    ])

    // Recent profiles
    setRecentProfiles([
      { id: 5, name: 'Food Lover', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop&crop=face', lastSeen: '2h ago' },
      { id: 6, name: 'Spice King', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=50&h=50&fit=crop&crop=face', lastSeen: '5h ago' },
      { id: 7, name: 'Desi Chef', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop&crop=face', lastSeen: '1d ago' }
    ])
  }, [])

  return (
    <div className="profile-sidebar">
      {/* Food Explorer - Small Box */}
      <div className="sidebar-box food-explorer">
        <div className="box-header">
          <MapPin className="w-4 h-4 text-orange-500" />
          <h3>Food Explorer</h3>
        </div>
        <div className="explorer-content">
          <div className="explorer-stat">
            <span className="stat-number">12</span>
            <span className="stat-label">Places Visited</span>
          </div>
          <div className="explorer-stat">
            <span className="stat-number">8</span>
            <span className="stat-label">New Discoveries</span>
          </div>
        </div>
      </div>

      {/* Taste Preferences - Small Box */}
      <div className="sidebar-box taste-preferences">
        <div className="box-header">
          <Heart className="w-4 h-4 text-red-500" />
          <h3>Taste Preferences</h3>
        </div>
        <div className="preferences-content">
          <div className="preference-tags">
            <span className="preference-tag">🌶️ Spicy</span>
            <span className="preference-tag">🍛 Indian</span>
            <span className="preference-tag">🍝 Italian</span>
          </div>
        </div>
      </div>

      {/* Friends - Big Box */}
      <div className="sidebar-box friends-section">
        <div className="box-header">
          <Users className="w-4 h-4 text-blue-500" />
          <h3>Friend Suggestions</h3>
        </div>
        <div className="friends-content">
          {friendSuggestions.map(friend => (
            <div key={friend.id} className="friend-item">
              <img 
                src={friend.avatar} 
                alt={friend.name}
                className="friend-avatar"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${friend.name}&background=ff6b35&color=fff&size=40`
                }}
              />
              <div className="friend-info">
                <span className="friend-name">{friend.name}</span>
                <span className="mutual-friends">{friend.mutualFriends} mutual friends</span>
              </div>
              <button className="follow-btn">Follow</button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent - Bottom Box */}
      <div className="sidebar-box recent-section">
        <div className="box-header">
          <Clock className="w-4 h-4 text-gray-500" />
          <h3>Recent</h3>
        </div>
        <div className="recent-content">
          {recentProfiles.map(profile => (
            <div key={profile.id} className="recent-item">
              <img 
                src={profile.avatar} 
                alt={profile.name}
                className="recent-avatar"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${profile.name}&background=6b7280&color=fff&size=32`
                }}
              />
              <div className="recent-info">
                <span className="recent-name">{profile.name}</span>
                <span className="recent-time">{profile.lastSeen}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ProfileSidebar
