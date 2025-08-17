import React, { useState, useEffect } from 'react'
import { BarChart3, Users, Heart, MessageCircle, TrendingUp, MapPin, Clock, Star } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import './VendorDashboard.css'

const VendorDashboard = () => {
  const { user, userProfile } = useAuth()
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalLikes: 0,
    totalComments: 0,
    totalViews: 0,
    followers: 0,
    engagement: 0
  })
  const [recentPosts, setRecentPosts] = useState([])
  const [analytics, setAnalytics] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      if (!user) {
        setLoading(false)
        return
      }

      // Fetch user's posts
      const { data: posts, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (postsError) {
        console.error('Posts error:', postsError)
        // Continue with empty posts instead of throwing
      }

      // Calculate stats
      const totalPosts = posts?.length || 0
      const totalLikes = posts?.reduce((sum, post) => sum + (post.likes_count || 0), 0) || 0
      const totalComments = posts?.reduce((sum, post) => sum + (post.comments_count || 0), 0) || 0
      const totalViews = posts?.reduce((sum, post) => sum + (post.views_count || 0), 0) || 0
      const engagement = totalPosts > 0 ? ((totalLikes + totalComments) / totalPosts).toFixed(1) : 0

      setStats({
        totalPosts,
        totalLikes,
        totalComments,
        totalViews,
        followers: Math.floor(Math.random() * 500) + 100, // Mock data
        engagement
      })

      setRecentPosts(posts?.slice(0, 5) || [])

      // Generate mock analytics data
      const mockAnalytics = generateMockAnalytics()
      setAnalytics(mockAnalytics)

    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateMockAnalytics = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    return days.map(day => ({
      day,
      views: Math.floor(Math.random() * 100) + 20,
      likes: Math.floor(Math.random() * 50) + 10,
      comments: Math.floor(Math.random() * 20) + 5
    }))
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const postTime = new Date(timestamp)
    const diffInHours = Math.floor((now - postTime) / (1000 * 60 * 60))
    
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d ago`
  }

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    } else {
      setLoading(false)
    }
  }, [user])

  // Fallback timeout to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        console.log('Loading timeout - setting loading to false')
        setLoading(false)
      }
    }, 5000) // 5 second timeout

    return () => clearTimeout(timeout)
  }, [loading])

  if (loading) {
    return (
      <BiteLayout>
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
          <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '1rem' }}>
            If this takes too long, please refresh the page
          </p>
        </div>
      </BiteLayout>
    )
  }

  if (!user) {
    return (
      <BiteLayout>
        <div className="dashboard-loading">
          <p>Please login to view dashboard</p>
          <button onClick={() => window.location.href = '/login'}>
            Go to Login
          </button>
        </div>
      </BiteLayout>
    )
  }

  return (
    <BiteLayout>
      <div className="vendor-dashboard">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div className="header-info">
            <h1>Vendor Dashboard</h1>
            <p>Welcome back, {userProfile?.name || 'Vendor'}! 🏪</p>
          </div>
          <div className="header-actions">
            <button className="action-btn primary">
              <TrendingUp size={18} />
              Boost Posts
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon posts">
              <BarChart3 size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalPosts}</h3>
              <p>Total Posts</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon likes">
              <Heart size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalLikes}</h3>
              <p>Total Likes</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon comments">
              <MessageCircle size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalComments}</h3>
              <p>Comments</p>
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
        </div>

        {/* Analytics Chart */}
        <div className="analytics-section">
          <h2>Weekly Analytics</h2>
          <div className="chart-container">
            <div className="chart">
              {analytics.map((data, index) => (
                <div key={index} className="chart-bar">
                  <div className="bar-group">
                    <div 
                      className="bar views" 
                      style={{ height: `${(data.views / 120) * 100}%` }}
                      title={`${data.views} views`}
                    ></div>
                    <div 
                      className="bar likes" 
                      style={{ height: `${(data.likes / 60) * 100}%` }}
                      title={`${data.likes} likes`}
                    ></div>
                    <div 
                      className="bar comments" 
                      style={{ height: `${(data.comments / 25) * 100}%` }}
                      title={`${data.comments} comments`}
                    ></div>
                  </div>
                  <span className="chart-label">{data.day}</span>
                </div>
              ))}
            </div>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color views"></div>
                <span>Views</span>
              </div>
              <div className="legend-item">
                <div className="legend-color likes"></div>
                <span>Likes</span>
              </div>
              <div className="legend-item">
                <div className="legend-color comments"></div>
                <span>Comments</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Posts */}
        <div className="recent-posts-section">
          <h2>Recent Posts</h2>
          <div className="posts-list">
            {recentPosts.length > 0 ? (
              recentPosts.map(post => (
                <div key={post.id} className="post-item">
                  <div className="post-image">
                    <img src={post.image_url || 'https://via.placeholder.com/80'} alt="Post" />
                  </div>
                  <div className="post-content">
                    <p className="post-text">{post.content.slice(0, 100)}...</p>
                    <div className="post-meta">
                      <span className="post-time">
                        <Clock size={14} />
                        {formatTimeAgo(post.created_at)}
                      </span>
                      {post.location && (
                        <span className="post-location">
                          <MapPin size={14} />
                          {post.location}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="post-stats">
                    <div className="stat-item">
                      <Heart size={16} />
                      <span>{post.likes_count || 0}</span>
                    </div>
                    <div className="stat-item">
                      <MessageCircle size={16} />
                      <span>{post.comments_count || 0}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-posts">
                <p>No posts yet. Start sharing your delicious food!</p>
                <button className="create-post-btn">Create First Post</button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <button className="quick-action-btn">
              <BarChart3 size={20} />
              <span>View Analytics</span>
            </button>
            <button className="quick-action-btn">
              <Users size={20} />
              <span>Manage Menu</span>
            </button>
            <button className="quick-action-btn">
              <Star size={20} />
              <span>Reviews</span>
            </button>
            <button className="quick-action-btn">
              <TrendingUp size={20} />
              <span>Promotions</span>
            </button>
          </div>
        </div>
      </div>
    </BiteLayout>
  )
}

export default VendorDashboard
