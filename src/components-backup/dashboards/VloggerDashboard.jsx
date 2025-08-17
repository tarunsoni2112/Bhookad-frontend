import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import {
  Video,
  Users,
  Eye,
  TrendingUp,
  MapPin,
  Search,
  Camera,
  Edit,
  Settings,
  LogOut,
  Star,
  Heart,
  Upload,
  Link,
  Image,
  CheckCircle,
  Clock,
  XCircle,
  BarChart3
} from 'lucide-react'
import VloggerAnalytics from '../analytics/VloggerAnalytics'
import MatchingDashboard from '../matching/MatchingDashboard'
import ContentDashboard from '../content/ContentDashboard'
import './Dashboard.css'

const VloggerDashboard = () => {
  const { user, userProfile, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('posts') // Start with posts for testing
  const [stats, setStats] = useState({
    totalVideos: 24,
    totalViews: 15420,
    subscribers: 2850,
    monthlyGrowth: 18
  })

  // Post upload state
  const [postForm, setPostForm] = useState({
    vendor_id: '',
    post_title: '',
    post_description: '',
    post_url: '',
    platform: 'youtube',
    screenshot: null
  })
  const [posts, setPosts] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [nearbyVendors] = useState([
    {
      id: 1,
      name: "Sharma Ji Ka Dhaba",
      cuisine: "North Indian",
      rating: 4.8,
      distance: "0.5 km",
      specialties: ["Butter Chicken", "Naan"]
    },
    {
      id: 2,
      name: "Mumbai Chaat Corner",
      cuisine: "Street Food",
      rating: 4.6,
      distance: "1.2 km",
      specialties: ["Pani Puri", "Bhel Puri"]
    },
    {
      id: 3,
      name: "Delhi Paratha Wala",
      cuisine: "North Indian",
      rating: 4.7,
      distance: "0.8 km",
      specialties: ["Aloo Paratha", "Lassi"]
    }
  ])

  const handleSignOut = async () => {
    await signOut()
  }

  // Post upload handlers
  const handlePostFormChange = (e) => {
    const { name, value, files } = e.target
    if (name === 'screenshot') {
      setPostForm(prev => ({ ...prev, screenshot: files[0] }))
    } else {
      setPostForm(prev => ({ ...prev, [name]: value }))
    }
  }

  const handlePostSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // For testing - simulate successful submission
      const newPost = {
        id: Date.now().toString(),
        ...postForm,
        status: 'pending',
        submitted_at: new Date().toISOString()
      }

      // Try backend first, fallback to local simulation
      try {
        const formData = new FormData()
        Object.keys(postForm).forEach(key => {
          if (postForm[key]) {
            formData.append(key, postForm[key])
          }
        })

        const response = await fetch('/api/vlogger-posts', {
          method: 'POST',
          body: formData,
          headers: {
            'Authorization': `Bearer ${user?.access_token || 'test-token'}`
          }
        })

        const result = await response.json()

        if (result.success) {
          alert('✅ Post submitted successfully! Waiting for admin approval.')
        } else {
          throw new Error('Backend failed')
        }
      } catch {
        // Simulate success for testing
        alert('✅ Post submitted successfully! (Testing mode - no backend)')
        setPosts(prev => [newPost, ...prev])
      }

      // Reset form
      setPostForm({
        vendor_id: '',
        post_title: '',
        post_description: '',
        post_url: '',
        platform: 'youtube',
        screenshot: null
      })

      // Refresh posts list
      fetchPosts()
    } catch (error) {
      console.error('Post submission error:', error)
      alert('Error submitting post. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const fetchPosts = async () => {
    try {
      // For testing - use dummy data if no backend
      const dummyPosts = [
        {
          id: '1',
          post_title: 'Amazing Street Food at Chandni Chowk',
          post_description: 'Tried the best golgappa and chaat in Delhi!',
          post_url: 'https://youtube.com/watch?v=test123',
          platform: 'youtube',
          status: 'approved',
          payout_amount: 150,
          submitted_at: new Date().toISOString(),
          admin_notes: 'Great content! Keep it up.'
        },
        {
          id: '2',
          post_title: 'Mumbai Vada Pav Review',
          post_description: 'Testing the famous vada pav from local vendor',
          post_url: 'https://instagram.com/p/test456',
          platform: 'instagram',
          status: 'pending',
          submitted_at: new Date().toISOString()
        }
      ]

      // Try backend first, fallback to dummy data
      try {
        const response = await fetch('/api/vlogger-posts', {
          headers: {
            'Authorization': `Bearer ${user?.access_token || 'test-token'}`
          }
        })
        const result = await response.json()
        if (result.success) {
          setPosts(result.posts)
        } else {
          setPosts(dummyPosts)
        }
      } catch {
        setPosts(dummyPosts)
      }
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
  }

  useEffect(() => {
    if (activeTab === 'posts') {
      fetchPosts()
    }
  }, [activeTab]) // Remove user dependency for testing

  const renderOverview = () => (
    <div className="dashboard-content">
      <div className="welcome-section">
        <h1>Welcome back, {userProfile?.full_name || 'Vlogger'}! 📹</h1>
        <p>Ready to discover and create amazing food content?</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Video size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalVideos}</h3>
            <p>Videos Created</p>
            <span className="stat-change positive">+3 this month</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Eye size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalViews.toLocaleString()}</h3>
            <p>Total Views</p>
            <span className="stat-change positive">+{stats.monthlyGrowth}% this month</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.subscribers.toLocaleString()}</h3>
            <p>Subscribers</p>
            <span className="stat-change positive">+125 this week</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Heart size={24} />
          </div>
          <div className="stat-info">
            <h3>892</h3>
            <p>Total Likes</p>
            <span className="stat-change positive">+45 today</span>
          </div>
        </div>
      </div>

      <div className="content-sections">
        <div className="section">
          <h2>Nearby Vendors to Explore</h2>
          <div className="vendor-list">
            {nearbyVendors.map(vendor => (
              <div key={vendor.id} className="vendor-card-small">
                <div className="vendor-info">
                  <h4>{vendor.name}</h4>
                  <p className="vendor-cuisine">{vendor.cuisine}</p>
                  <p className="vendor-specialties">{vendor.specialties.join(', ')}</p>
                  <div className="vendor-meta">
                    <span className="rating">
                      <Star size={14} />
                      {vendor.rating}
                    </span>
                    <span className="distance">
                      <MapPin size={14} />
                      {vendor.distance}
                    </span>
                  </div>
                </div>
                <div className="vendor-actions">
                  <button className="btn-small primary">Visit</button>
                  <button className="btn-small secondary">Save</button>
                </div>
              </div>
            ))}
          </div>
          <button className="btn-secondary">Explore More Vendors</button>
        </div>

        <div className="section">
          <h2>Content Ideas</h2>
          <div className="idea-list">
            <div className="idea-item">
              <div className="idea-icon">🌮</div>
              <div className="idea-content">
                <h4>Street Taco Challenge</h4>
                <p>Try 5 different taco vendors in one day</p>
              </div>
            </div>
            <div className="idea-item">
              <div className="idea-icon">🍜</div>
              <div className="idea-content">
                <h4>Ramen vs Street Noodles</h4>
                <p>Compare traditional ramen with local street noodles</p>
              </div>
            </div>
            <div className="idea-item">
              <div className="idea-icon">🥘</div>
              <div className="idea-content">
                <h4>Regional Curry Tour</h4>
                <p>Explore different regional curry styles</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderProfile = () => (
    <div className="dashboard-content">
      <div className="profile-section">
        <h1>Creator Profile</h1>
        <div className="profile-form">
          <div className="form-row">
            <div className="form-group">
              <label>Channel Name</label>
              <input 
                type="text" 
                value={userProfile?.full_name || ''} 
                placeholder="Enter your channel name"
              />
            </div>
            <div className="form-group">
              <label>Content Category</label>
              <select value={userProfile?.content_category || ''}>
                <option value="">Select category</option>
                <option value="food-reviews">Food Reviews</option>
                <option value="street-food">Street Food</option>
                <option value="cooking">Cooking</option>
                <option value="food-travel">Food Travel</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>YouTube Channel</label>
              <input 
                type="url" 
                value={userProfile?.youtube_channel || ''} 
                placeholder="https://youtube.com/@yourchannel"
              />
            </div>
            <div className="form-group">
              <label>Instagram Handle</label>
              <input 
                type="text" 
                value={userProfile?.instagram_handle || ''} 
                placeholder="@yourusername"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Subscriber Count</label>
              <input 
                type="number" 
                value={userProfile?.subscriber_count || ''} 
                placeholder="Enter your subscriber count"
              />
            </div>
            <div className="form-group">
              <label>City</label>
              <input 
                type="text" 
                value={userProfile?.location_city || ''} 
                placeholder="Enter your city"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Bio</label>
            <textarea 
              value={userProfile?.bio || ''} 
              placeholder="Tell vendors and viewers about yourself..."
              rows="4"
            />
          </div>

          <button className="btn-primary">Save Changes</button>
        </div>
      </div>
    </div>
  )

  const renderPosts = () => (
    <div className="dashboard-content">
      <div className="posts-section">
        <h1>My Posts & Submissions</h1>

        {/* Post Upload Form */}
        <div className="post-upload-card">
          <h2>Submit New Post</h2>
          <form onSubmit={handlePostSubmit} className="post-form">
            <div className="form-row">
              <div className="form-group">
                <label>Vendor</label>
                <select
                  name="vendor_id"
                  value={postForm.vendor_id}
                  onChange={handlePostFormChange}
                  required
                >
                  <option value="">Select Vendor</option>
                  {nearbyVendors.map(vendor => (
                    <option key={vendor.id} value={vendor.id}>
                      {vendor.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Platform</label>
                <select
                  name="platform"
                  value={postForm.platform}
                  onChange={handlePostFormChange}
                  required
                >
                  <option value="youtube">YouTube</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="tiktok">TikTok</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Post Title</label>
              <input
                type="text"
                name="post_title"
                value={postForm.post_title}
                onChange={handlePostFormChange}
                placeholder="Enter your post title"
                required
              />
            </div>

            <div className="form-group">
              <label>Post Description</label>
              <textarea
                name="post_description"
                value={postForm.post_description}
                onChange={handlePostFormChange}
                placeholder="Describe your post content..."
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Post URL</label>
              <input
                type="url"
                name="post_url"
                value={postForm.post_url}
                onChange={handlePostFormChange}
                placeholder="https://youtube.com/watch?v=..."
                required
              />
            </div>

            <div className="form-group">
              <label>Screenshot (Optional)</label>
              <input
                type="file"
                name="screenshot"
                onChange={handlePostFormChange}
                accept="image/*"
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Post'}
            </button>
          </form>
        </div>

        {/* Posts List */}
        <div className="posts-list">
          <h2>Submission History</h2>
          {posts.length === 0 ? (
            <div className="empty-state">
              <Upload size={48} />
              <h3>No posts submitted yet</h3>
              <p>Submit your first post to start earning!</p>
            </div>
          ) : (
            <div className="posts-grid">
              {posts.map(post => (
                <div key={post.id} className="post-card">
                  <div className="post-header">
                    <h3>{post.post_title}</h3>
                    <span className={`status-badge ${post.status}`}>
                      {post.status === 'pending' && <Clock size={16} />}
                      {post.status === 'approved' && <CheckCircle size={16} />}
                      {post.status === 'rejected' && <XCircle size={16} />}
                      {post.status}
                    </span>
                  </div>
                  <p className="post-description">{post.post_description}</p>
                  <div className="post-meta">
                    <span className="platform">{post.platform}</span>
                    <span className="submitted-date">
                      {new Date(post.submitted_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="post-actions">
                    <a href={post.post_url} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                      <Link size={16} />
                      View Post
                    </a>
                    {post.status === 'approved' && post.payout_amount && (
                      <span className="payout-amount">₹{post.payout_amount}</span>
                    )}
                  </div>
                  {post.admin_notes && (
                    <div className="admin-notes">
                      <strong>Admin Notes:</strong> {post.admin_notes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderDiscover = () => (
    <div className="dashboard-content">
      <div className="discover-section">
        <h1>Discover Vendors</h1>
        <div className="search-filters">
          <div className="search-bar">
            <Search size={20} />
            <input type="text" placeholder="Search vendors, cuisine, location..." />
          </div>
          <div className="filter-buttons">
            <button className="filter-btn active">All</button>
            <button className="filter-btn">North Indian</button>
            <button className="filter-btn">Street Food</button>
            <button className="filter-btn">South Indian</button>
            <button className="filter-btn">Chinese</button>
          </div>
        </div>

        <div className="vendor-grid">
          {nearbyVendors.map(vendor => (
            <div key={vendor.id} className="vendor-card">
              <div className="vendor-image">
                <span className="food-emoji">🍛</span>
              </div>
              <div className="vendor-info">
                <h3>{vendor.name}</h3>
                <p className="vendor-cuisine">{vendor.cuisine}</p>
                <p className="vendor-specialties">{vendor.specialties.join(', ')}</p>
                <div className="vendor-meta">
                  <span className="rating">
                    <Star size={16} />
                    {vendor.rating}
                  </span>
                  <span className="distance">
                    <MapPin size={16} />
                    {vendor.distance}
                  </span>
                </div>
                <div className="vendor-actions">
                  <button className="btn-primary">Visit Now</button>
                  <button className="btn-secondary">Save for Later</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="dashboard-container">
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="user-info">
            <div className="user-avatar">
              {userProfile?.full_name?.charAt(0) || 'V'}
            </div>
            <div className="user-details">
              <h3>{userProfile?.full_name || 'Vlogger'}</h3>
              <p>{userProfile?.subscriber_count || 0} subscribers</p>
              <span className="user-role">Vlogger</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Video size={20} />
            Overview
          </button>
          <button
            className={`nav-item ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            <Upload size={20} />
            My Posts
          </button>
          <button
            className={`nav-item ${activeTab === 'discover' ? 'active' : ''}`}
            onClick={() => setActiveTab('discover')}
          >
            <Search size={20} />
            Discover
          </button>
          <button
            className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <Edit size={20} />
            Profile
          </button>
          <button
            className={`nav-item ${activeTab === 'matching' ? 'active' : ''}`}
            onClick={() => setActiveTab('matching')}
          >
            <Users size={20} />
            AI Matching
          </button>
          <button
            className={`nav-item ${activeTab === 'content' ? 'active' : ''}`}
            onClick={() => setActiveTab('content')}
          >
            <Video size={20} />
            Content
          </button>
          <button
            className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart3 size={20} />
            Analytics
          </button>
          <button 
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={20} />
            Settings
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item logout" onClick={handleSignOut}>
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </div>

      <div className="dashboard-main">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'posts' && renderPosts()}
        {activeTab === 'discover' && renderDiscover()}
        {activeTab === 'profile' && renderProfile()}
        {activeTab === 'matching' && <MatchingDashboard />}
        {activeTab === 'content' && <ContentDashboard />}
        {activeTab === 'analytics' && <VloggerAnalytics />}
        {activeTab === 'settings' && (
          <div className="dashboard-content">
            <h1>Settings</h1>
            <p>Settings panel coming soon...</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default VloggerDashboard
