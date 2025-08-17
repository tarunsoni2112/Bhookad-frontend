import React from 'react'
import { Video, Users, Heart, MessageCircle, TrendingUp, DollarSign, Award, Eye } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import { useAuth } from '../contexts/AuthContext'
import './VloggerDashboard.css'

const VloggerDashboard = () => {
  const { userProfile } = useAuth()

  // Mock data for vlogger dashboard
  const stats = {
    totalVideos: 18,
    totalViews: 12500,
    totalLikes: 2340,
    totalComments: 567,
    followers: 890,
    earnings: 15600,
    avgEngagement: 12.5,
    monthlyGrowth: 23
  }

  const recentVideos = [
    {
      id: 1,
      title: "Best Street Food in Chandni Chowk | Food Review",
      thumbnail: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400",
      views: 2500,
      likes: 145,
      comments: 32,
      earnings: 850,
      uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      duration: "8:45"
    },
    {
      id: 2,
      title: "South Indian Breakfast Tour | Authentic Dosa Places",
      thumbnail: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=400",
      views: 1800,
      likes: 98,
      comments: 24,
      earnings: 620,
      uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      duration: "12:30"
    },
    {
      id: 3,
      title: "Trying Viral Food Trends | Hit or Miss?",
      thumbnail: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400",
      views: 3200,
      likes: 210,
      comments: 45,
      earnings: 1100,
      uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      duration: "15:20"
    }
  ]

  const collaborationRequests = [
    {
      id: 1,
      vendor: "Delhi Street Foods",
      location: "Chandni Chowk, Delhi",
      offer: "₹2,500",
      type: "Food Review",
      status: "pending",
      requestedAt: "2 days ago"
    },
    {
      id: 2,
      vendor: "South Spice Corner",
      location: "Karol Bagh, Delhi",
      offer: "₹1,800",
      type: "Menu Showcase",
      status: "accepted",
      requestedAt: "5 days ago"
    },
    {
      id: 3,
      vendor: "Punjab Da Dhaba",
      location: "Lajpat Nagar, Delhi",
      offer: "₹3,200",
      type: "Live Review",
      status: "pending",
      requestedAt: "1 week ago"
    }
  ]

  const monthlyEarnings = [
    { month: 'Jan', amount: 8500 },
    { month: 'Feb', amount: 9200 },
    { month: 'Mar', amount: 11800 },
    { month: 'Apr', amount: 13400 },
    { month: 'May', amount: 15600 },
    { month: 'Jun', amount: 18200 }
  ]

  const formatDuration = (duration) => duration
  const formatTimeAgo = (timestamp) => {
    const days = Math.floor((Date.now() - new Date(timestamp)) / (1000 * 60 * 60 * 24))
    return `${days} days ago`
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return '#10b981'
      case 'pending': return '#f59e0b'
      case 'rejected': return '#ef4444'
      default: return '#6b7280'
    }
  }

  return (
    <BiteLayout>
      <div className="vlogger-dashboard">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div className="header-info">
            <h1>Vlogger Dashboard</h1>
            <p>Welcome back, {userProfile?.name || 'Content Creator'}! 🎥</p>
          </div>
          <div className="header-actions">
            <button className="action-btn primary">
              <Video size={18} />
              Create Content
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon videos">
              <Video size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalVideos}</h3>
              <p>Total Videos</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon views">
              <Eye size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalViews.toLocaleString()}</h3>
              <p>Total Views</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon followers">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.followers}</h3>
              <p>Followers</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon earnings">
              <DollarSign size={24} />
            </div>
            <div className="stat-content">
              <h3>₹{stats.earnings.toLocaleString()}</h3>
              <p>Total Earnings</p>
            </div>
          </div>
        </div>

        {/* Earnings Chart */}
        <div className="earnings-section">
          <h2>Monthly Earnings</h2>
          <div className="earnings-chart">
            {monthlyEarnings.map((data, index) => (
              <div key={index} className="earnings-bar">
                <div 
                  className="bar"
                  style={{ height: `${(data.amount / 20000) * 100}%` }}
                  title={`₹${data.amount.toLocaleString()}`}
                ></div>
                <span className="bar-label">{data.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Videos */}
        <div className="recent-videos-section">
          <h2>Recent Videos</h2>
          <div className="videos-list">
            {recentVideos.map(video => (
              <div key={video.id} className="video-item">
                <div className="video-thumbnail">
                  <img src={video.thumbnail} alt={video.title} />
                  <span className="video-duration">{video.duration}</span>
                </div>
                <div className="video-content">
                  <h4 className="video-title">{video.title}</h4>
                  <div className="video-stats">
                    <span><Eye size={14} /> {video.views.toLocaleString()}</span>
                    <span><Heart size={14} /> {video.likes}</span>
                    <span><MessageCircle size={14} /> {video.comments}</span>
                  </div>
                  <div className="video-meta">
                    <span>{formatTimeAgo(video.uploadedAt)}</span>
                  </div>
                </div>
                <div className="video-earnings">
                  <span className="earnings-amount">₹{video.earnings}</span>
                  <span className="earnings-label">Earned</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Collaboration Requests */}
        <div className="collaboration-section">
          <h2>Collaboration Requests</h2>
          <div className="collaboration-list">
            {collaborationRequests.map(request => (
              <div key={request.id} className="collaboration-item">
                <div className="collaboration-info">
                  <h4>{request.vendor}</h4>
                  <p>{request.location}</p>
                  <span className="collaboration-type">{request.type}</span>
                </div>
                <div className="collaboration-details">
                  <div className="offer-amount">₹{request.offer}</div>
                  <div 
                    className="collaboration-status"
                    style={{ color: getStatusColor(request.status) }}
                  >
                    {request.status.toUpperCase()}
                  </div>
                </div>
                <div className="collaboration-actions">
                  {request.status === 'pending' && (
                    <>
                      <button className="accept-btn">Accept</button>
                      <button className="reject-btn">Reject</button>
                    </>
                  )}
                  {request.status === 'accepted' && (
                    <button className="contact-btn">Contact</button>
                  )}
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
              <Video size={20} />
              <span>Upload Video</span>
            </button>
            <button className="quick-action-btn">
              <TrendingUp size={20} />
              <span>Analytics</span>
            </button>
            <button className="quick-action-btn">
              <Award size={20} />
              <span>Achievements</span>
            </button>
            <button className="quick-action-btn">
              <Users size={20} />
              <span>Collaborations</span>
            </button>
          </div>
        </div>
      </div>
    </BiteLayout>
  )
}

export default VloggerDashboard
