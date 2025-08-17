import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { 
  Users, 
  Store, 
  Video, 
  DollarSign, 
  TrendingUp, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock,
  Crown,
  Settings,
  LogOut,
  Search,
  Filter,
  Download,
  BarChart3,
  UserCheck,
  AlertTriangle
} from 'lucide-react'
import './Dashboard.css'

const AdminDashboard = () => {
  const { user, userProfile, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState({
    totalVendors: 156,
    totalVloggers: 89,
    pendingPosts: 12,
    totalRevenue: 245000,
    monthlyGrowth: 23,
    activePromotions: 34,
    totalPayouts: 89000,
    platformFee: 24500
  })

  // Posts management state
  const [pendingPosts, setPendingPosts] = useState([])
  const [selectedPost, setSelectedPost] = useState(null)
  const [reviewNotes, setReviewNotes] = useState('')
  const [payoutAmount, setPayoutAmount] = useState('')

  // Users management state
  const [vendors, setVendors] = useState([])
  const [vloggers, setVloggers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  const handleSignOut = async () => {
    await signOut()
  }

  // Fetch pending posts for approval
  const fetchPendingPosts = async () => {
    try {
      // Dummy data for testing
      const dummyPosts = [
        {
          id: '1',
          post_title: 'Amazing Street Food at Chandni Chowk',
          post_description: 'Tried the best golgappa and chaat in Delhi!',
          post_url: 'https://youtube.com/watch?v=test123',
          platform: 'youtube',
          status: 'pending',
          submitted_at: new Date().toISOString(),
          vlogger: { name: 'FoodieExplorer', username: '@foodie_explorer' },
          vendor: { name: 'Sharma Ji Ka Dhaba', location: 'Chandni Chowk' }
        },
        {
          id: '2',
          post_title: 'Mumbai Vada Pav Review',
          post_description: 'Testing the famous vada pav from local vendor',
          post_url: 'https://instagram.com/p/test456',
          platform: 'instagram',
          status: 'pending',
          submitted_at: new Date().toISOString(),
          vlogger: { name: 'MumbaiEats', username: '@mumbai_eats' },
          vendor: { name: 'Vada Pav Corner', location: 'Dadar' }
        }
      ]
      setPendingPosts(dummyPosts)
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
  }

  // Handle post approval/rejection
  const handlePostReview = async (postId, action) => {
    try {
      const updatedPosts = pendingPosts.map(post => 
        post.id === postId 
          ? { ...post, status: action, admin_notes: reviewNotes, payout_amount: action === 'approved' ? parseFloat(payoutAmount) : null }
          : post
      ).filter(post => post.status === 'pending')

      setPendingPosts(updatedPosts)
      setSelectedPost(null)
      setReviewNotes('')
      setPayoutAmount('')
      
      alert(`Post ${action} successfully!`)
    } catch (error) {
      console.error('Error reviewing post:', error)
      alert('Error processing review. Please try again.')
    }
  }

  // Fetch users data
  const fetchUsers = async () => {
    try {
      // Dummy data for testing
      const dummyVendors = [
        { id: '1', name: 'Sharma Ji Ka Dhaba', email: 'sharma@dhaba.com', location: 'Chandni Chowk', status: 'active', revenue: 45000 },
        { id: '2', name: 'Mumbai Chaat Corner', email: 'mumbai@chaat.com', location: 'Dadar', status: 'active', revenue: 32000 },
        { id: '3', name: 'Delhi Paratha Wala', email: 'delhi@paratha.com', location: 'Karol Bagh', status: 'pending', revenue: 0 }
      ]

      const dummyVloggers = [
        { id: '1', name: 'FoodieExplorer', email: 'foodie@explorer.com', followers: 85000, earnings: 15000, status: 'verified' },
        { id: '2', name: 'MumbaiEats', email: 'mumbai@eats.com', followers: 45000, earnings: 8500, status: 'verified' },
        { id: '3', name: 'DelhiFoodie', email: 'delhi@foodie.com', followers: 25000, earnings: 3200, status: 'pending' }
      ]

      setVendors(dummyVendors)
      setVloggers(dummyVloggers)
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  useEffect(() => {
    if (activeTab === 'posts') {
      fetchPendingPosts()
    } else if (activeTab === 'users') {
      fetchUsers()
    }
  }, [activeTab])

  const renderOverview = () => (
    <div className="dashboard-content">
      <div className="welcome-section">
        <h1>Admin Dashboard 👨‍💼</h1>
        <p>Platform overview and management controls</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Store size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalVendors}</h3>
            <p>Total Vendors</p>
            <span className="stat-change positive">+12 this month</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Video size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalVloggers}</h3>
            <p>Total Vloggers</p>
            <span className="stat-change positive">+8 this month</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.pendingPosts}</h3>
            <p>Pending Posts</p>
            <span className="stat-change neutral">Needs review</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <h3>₹{stats.totalRevenue.toLocaleString()}</h3>
            <p>Total Revenue</p>
            <span className="stat-change positive">+{stats.monthlyGrowth}% this month</span>
          </div>
        </div>
      </div>

      <div className="admin-quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button className="action-btn primary" onClick={() => setActiveTab('posts')}>
            <CheckCircle size={20} />
            Review Posts ({stats.pendingPosts})
          </button>
          <button className="action-btn secondary" onClick={() => setActiveTab('users')}>
            <Users size={20} />
            Manage Users
          </button>
          <button className="action-btn secondary" onClick={() => setActiveTab('analytics')}>
            <BarChart3 size={20} />
            View Analytics
          </button>
          <button className="action-btn secondary" onClick={() => setActiveTab('payouts')}>
            <DollarSign size={20} />
            Process Payouts
          </button>
        </div>
      </div>

      <div className="admin-overview-cards">
        <div className="overview-card">
          <h3>Recent Activity</h3>
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-icon">
                <CheckCircle size={16} />
              </div>
              <div className="activity-content">
                <p>Post approved for FoodieExplorer</p>
                <span>2 hours ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon">
                <Crown size={16} />
              </div>
              <div className="activity-content">
                <p>Sharma Ji Ka Dhaba purchased Premium promotion</p>
                <span>4 hours ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon">
                <UserCheck size={16} />
              </div>
              <div className="activity-content">
                <p>New vlogger MumbaiEats verified</p>
                <span>1 day ago</span>
              </div>
            </div>
          </div>
        </div>

        <div className="overview-card">
          <h3>Platform Health</h3>
          <div className="health-metrics">
            <div className="health-item">
              <span>Active Promotions</span>
              <span className="health-value">{stats.activePromotions}</span>
            </div>
            <div className="health-item">
              <span>Monthly Payouts</span>
              <span className="health-value">₹{stats.totalPayouts.toLocaleString()}</span>
            </div>
            <div className="health-item">
              <span>Platform Fee</span>
              <span className="health-value">₹{stats.platformFee.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderPostApprovals = () => (
    <div className="dashboard-content">
      <div className="section-header">
        <h1>Post Approvals 📝</h1>
        <p>Review and approve vlogger submissions</p>
      </div>

      {pendingPosts.length === 0 ? (
        <div className="empty-state">
          <CheckCircle size={48} />
          <h3>All caught up!</h3>
          <p>No pending posts to review</p>
        </div>
      ) : (
        <div className="posts-approval-list">
          {pendingPosts.map(post => (
            <div key={post.id} className="approval-post-card">
              <div className="post-header">
                <div className="post-info">
                  <h3>{post.post_title}</h3>
                  <p className="post-description">{post.post_description}</p>
                  <div className="post-meta">
                    <span className="platform-badge">{post.platform}</span>
                    <span className="submitted-date">
                      Submitted: {new Date(post.submitted_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="post-actions">
                  <a
                    href={post.post_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <Eye size={16} />
                    View Post
                  </a>
                </div>
              </div>

              <div className="creator-vendor-info">
                <div className="creator-info">
                  <h4>Vlogger</h4>
                  <p>{post.vlogger.name}</p>
                  <span>{post.vlogger.username}</span>
                </div>
                <div className="vendor-info">
                  <h4>Vendor</h4>
                  <p>{post.vendor.name}</p>
                  <span>{post.vendor.location}</span>
                </div>
              </div>

              <div className="approval-actions">
                <div className="approval-form">
                  <div className="form-group">
                    <label>Admin Notes</label>
                    <textarea
                      value={selectedPost === post.id ? reviewNotes : ''}
                      onChange={(e) => {
                        setSelectedPost(post.id)
                        setReviewNotes(e.target.value)
                      }}
                      placeholder="Add notes for the vlogger..."
                      rows="2"
                    />
                  </div>
                  <div className="form-group">
                    <label>Payout Amount (₹)</label>
                    <input
                      type="number"
                      value={selectedPost === post.id ? payoutAmount : ''}
                      onChange={(e) => {
                        setSelectedPost(post.id)
                        setPayoutAmount(e.target.value)
                      }}
                      placeholder="Enter payout amount"
                      min="0"
                      step="50"
                    />
                  </div>
                </div>
                <div className="action-buttons">
                  <button
                    className="btn-success"
                    onClick={() => handlePostReview(post.id, 'approved')}
                    disabled={selectedPost === post.id && (!payoutAmount || !reviewNotes)}
                  >
                    <CheckCircle size={16} />
                    Approve
                  </button>
                  <button
                    className="btn-danger"
                    onClick={() => handlePostReview(post.id, 'rejected')}
                    disabled={selectedPost === post.id && !reviewNotes}
                  >
                    <XCircle size={16} />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const renderUserManagement = () => (
    <div className="dashboard-content">
      <div className="section-header">
        <h1>User Management 👥</h1>
        <div className="search-controls">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="user-management-tabs">
        <div className="tab-buttons">
          <button className="tab-btn active">Vendors ({vendors.length})</button>
          <button className="tab-btn">Vloggers ({vloggers.length})</button>
        </div>

        <div className="users-table">
          <div className="table-header">
            <span>Name</span>
            <span>Email</span>
            <span>Location/Followers</span>
            <span>Revenue/Earnings</span>
            <span>Status</span>
            <span>Actions</span>
          </div>
          {vendors.map(vendor => (
            <div key={vendor.id} className="table-row">
              <span className="user-name">{vendor.name}</span>
              <span>{vendor.email}</span>
              <span>{vendor.location}</span>
              <span className="revenue">₹{vendor.revenue.toLocaleString()}</span>
              <span className={`status-badge ${vendor.status}`}>{vendor.status}</span>
              <div className="row-actions">
                <button className="btn-small">View</button>
                <button className="btn-small">Edit</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderPayouts = () => (
    <div className="dashboard-content">
      <h1>Payout Management 💰</h1>
      <p>Coming soon...</p>
    </div>
  )

  const renderAnalytics = () => (
    <div className="dashboard-content">
      <h1>Platform Analytics 📊</h1>
      <p>Coming soon...</p>
    </div>
  )

  const renderSettings = () => (
    <div className="dashboard-content">
      <h1>Admin Settings ⚙️</h1>
      <p>Coming soon...</p>
    </div>
  )

  return (
    <div className="dashboard-container">
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="user-info">
            <div className="user-avatar admin">
              👨‍💼
            </div>
            <div className="user-details">
              <h3>Admin Panel</h3>
              <p>Platform Manager</p>
              <span className="user-role">Administrator</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <BarChart3 size={20} />
            Overview
          </button>
          <button 
            className={`nav-item ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            <CheckCircle size={20} />
            Post Approvals
            {stats.pendingPosts > 0 && <span className="notification-badge">{stats.pendingPosts}</span>}
          </button>
          <button 
            className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={20} />
            User Management
          </button>
          <button 
            className={`nav-item ${activeTab === 'payouts' ? 'active' : ''}`}
            onClick={() => setActiveTab('payouts')}
          >
            <DollarSign size={20} />
            Payouts
          </button>
          <button 
            className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <TrendingUp size={20} />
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
        {activeTab === 'posts' && renderPostApprovals()}
        {activeTab === 'users' && renderUserManagement()}
        {activeTab === 'payouts' && renderPayouts()}
        {activeTab === 'analytics' && renderAnalytics()}
        {activeTab === 'settings' && renderSettings()}
      </div>
    </div>
  )
}

export default AdminDashboard
