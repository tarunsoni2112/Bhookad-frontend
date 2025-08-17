import React from 'react'
import { Heart, MessageCircle, Bookmark, TrendingUp, MapPin, Clock, Star, Users } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import { useAuth } from '../contexts/AuthContext'
import './UserDashboard.css'

const UserDashboard = () => {
  const { userProfile } = useAuth()

  // Mock data for user dashboard
  const stats = {
    postsLiked: 156,
    postsShared: 23,
    bookmarks: 45,
    following: 89,
    followers: 67,
    reviews: 34
  }

  const recentActivity = [
    {
      id: 1,
      type: 'like',
      content: "Liked Rajesh's Chole Bhature post",
      time: '2h ago',
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400'
    },
    {
      id: 2,
      type: 'comment',
      content: "Commented on Priya's Masala Dosa",
      time: '4h ago',
      image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400'
    },
    {
      id: 3,
      type: 'bookmark',
      content: "Saved Amit's Butter Chicken recipe",
      time: '1d ago',
      image: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400'
    },
    {
      id: 4,
      type: 'follow',
      content: "Started following Food Vlogger Neha",
      time: '2d ago',
      image: 'https://images.unsplash.com/photo-1494790108755-2616c9c0e8e0?w=400'
    }
  ]

  const bookmarkedPosts = [
    {
      id: 1,
      title: "Best Street Food in Delhi",
      vendor: "Delhi Street Foods",
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400',
      location: "Chandni Chowk, Delhi"
    },
    {
      id: 2,
      title: "Authentic South Indian Breakfast",
      vendor: "South Spice Corner",
      image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400',
      location: "Karol Bagh, Delhi"
    },
    {
      id: 3,
      title: "Punjabi Thali Special",
      vendor: "Punjab Da Dhaba",
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400',
      location: "Lajpat Nagar, Delhi"
    }
  ]

  const recommendations = [
    {
      id: 1,
      name: "Spice Garden",
      type: "North Indian",
      rating: 4.5,
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400',
      location: "CP, Delhi"
    },
    {
      id: 2,
      name: "Dosa Corner",
      type: "South Indian",
      rating: 4.3,
      image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400',
      location: "Saket, Delhi"
    },
    {
      id: 3,
      name: "Chaat Wala",
      type: "Street Food",
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400',
      location: "India Gate, Delhi"
    }
  ]

  const getActivityIcon = (type) => {
    switch (type) {
      case 'like': return <Heart size={16} className="activity-icon like" />
      case 'comment': return <MessageCircle size={16} className="activity-icon comment" />
      case 'bookmark': return <Bookmark size={16} className="activity-icon bookmark" />
      case 'follow': return <Users size={16} className="activity-icon follow" />
      default: return <Star size={16} className="activity-icon" />
    }
  }

  return (
    <BiteLayout>
      <div className="user-dashboard">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div className="header-info">
            <h1>My Dashboard</h1>
            <p>Welcome back, {userProfile?.name || 'Food Explorer'}! 👤</p>
          </div>
          <div className="header-actions">
            <button className="action-btn primary">
              <TrendingUp size={18} />
              Discover Food
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon likes">
              <Heart size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.postsLiked}</h3>
              <p>Posts Liked</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon bookmarks">
              <Bookmark size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.bookmarks}</h3>
              <p>Bookmarks</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon following">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.following}</h3>
              <p>Following</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon reviews">
              <Star size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.reviews}</h3>
              <p>Reviews</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="activity-section">
          <h2>Recent Activity</h2>
          <div className="activity-list">
            {recentActivity.map(activity => (
              <div key={activity.id} className="activity-item">
                <div className="activity-image">
                  <img src={activity.image} alt="Activity" />
                </div>
                <div className="activity-content">
                  <div className="activity-text">
                    {getActivityIcon(activity.type)}
                    <span>{activity.content}</span>
                  </div>
                  <div className="activity-time">
                    <Clock size={12} />
                    {activity.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bookmarked Posts */}
        <div className="bookmarks-section">
          <h2>Your Bookmarks</h2>
          <div className="bookmarks-grid">
            {bookmarkedPosts.map(post => (
              <div key={post.id} className="bookmark-card">
                <div className="bookmark-image">
                  <img src={post.image} alt={post.title} />
                  <div className="bookmark-overlay">
                    <Bookmark size={20} />
                  </div>
                </div>
                <div className="bookmark-content">
                  <h4>{post.title}</h4>
                  <p className="bookmark-vendor">{post.vendor}</p>
                  <div className="bookmark-location">
                    <MapPin size={14} />
                    <span>{post.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="recommendations-section">
          <h2>Recommended for You</h2>
          <div className="recommendations-grid">
            {recommendations.map(rec => (
              <div key={rec.id} className="recommendation-card">
                <div className="rec-image">
                  <img src={rec.image} alt={rec.name} />
                </div>
                <div className="rec-content">
                  <h4>{rec.name}</h4>
                  <p className="rec-type">{rec.type}</p>
                  <div className="rec-meta">
                    <div className="rec-rating">
                      <Star size={14} />
                      <span>{rec.rating}</span>
                    </div>
                    <div className="rec-location">
                      <MapPin size={14} />
                      <span>{rec.location}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <button className="quick-action-btn">
              <Heart size={20} />
              <span>Liked Posts</span>
            </button>
            <button className="quick-action-btn">
              <Bookmark size={20} />
              <span>My Bookmarks</span>
            </button>
            <button className="quick-action-btn">
              <Users size={20} />
              <span>Following</span>
            </button>
            <button className="quick-action-btn">
              <Star size={20} />
              <span>My Reviews</span>
            </button>
          </div>
        </div>
      </div>
    </BiteLayout>
  )
}

export default UserDashboard
