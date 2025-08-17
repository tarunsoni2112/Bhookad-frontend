import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Video, 
  Image, 
  Clock, 
  CheckCircle, 
  XCircle,
  Edit,
  Trash2,
  Eye,
  DollarSign,
  TrendingUp,
  Filter,
  Upload,
  Play,
  FileText
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import contentService from '../../services/contentService'
import ContentForm from './ContentForm'
import ContentCard from './ContentCard'
import './Content.css'

const ContentDashboard = () => {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showContentForm, setShowContentForm] = useState(false)
  const [selectedPost, setSelectedPost] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  
  const [filters, setFilters] = useState({
    status: '',
    postType: ''
  })

  useEffect(() => {
    loadContent()
    loadAnalytics()
  }, [currentPage, filters])

  const loadContent = async () => {
    try {
      setLoading(true)
      
      const result = await contentService.getVloggerPosts(null, {
        page: currentPage,
        limit: 10,
        ...filters
      })

      if (result.success) {
        setPosts(result.posts)
        setTotalPages(result.totalPages)
      } else {
        console.error('Failed to load content:', result.error)
      }
    } catch (error) {
      console.error('Load content error:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadAnalytics = async () => {
    try {
      const result = await contentService.getContentAnalytics()
      if (result.success) {
        setAnalytics(result.analytics)
      }
    } catch (error) {
      console.error('Load analytics error:', error)
    }
  }

  const handleContentSubmit = async (contentData) => {
    try {
      const result = await contentService.createPost(contentData)

      if (result.success) {
        setShowContentForm(false)
        loadContent()
        loadAnalytics()
        alert('Content submitted successfully! It will be reviewed by our team.')
      } else {
        alert(`Failed to submit content: ${result.error}`)
      }
    } catch (error) {
      console.error('Submit content error:', error)
      alert('Failed to submit content')
    }
  }

  const handleContentUpdate = async (postId, updateData) => {
    try {
      const result = await contentService.updatePost(postId, updateData)
      
      if (result.success) {
        loadContent()
        setSelectedPost(null)
        alert('Content updated successfully!')
      } else {
        alert(`Failed to update content: ${result.error}`)
      }
    } catch (error) {
      console.error('Update content error:', error)
      alert('Failed to update content')
    }
  }

  const handleContentDelete = async (postId) => {
    if (!confirm('Are you sure you want to delete this content?')) {
      return
    }

    try {
      const result = await contentService.deletePost(postId)
      
      if (result.success) {
        loadContent()
        loadAnalytics()
        alert('Content deleted successfully!')
      } else {
        alert(`Failed to delete content: ${result.error}`)
      }
    } catch (error) {
      console.error('Delete content error:', error)
      alert('Failed to delete content')
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle size={16} className="text-green-500" />
      case 'rejected':
        return <XCircle size={16} className="text-red-500" />
      case 'pending':
        return <Clock size={16} className="text-yellow-500" />
      default:
        return <Clock size={16} className="text-gray-500" />
    }
  }

  const getStatusClass = (status) => {
    switch (status) {
      case 'approved':
        return 'status-approved'
      case 'rejected':
        return 'status-rejected'
      case 'pending':
        return 'status-pending'
      default:
        return 'status-unknown'
    }
  }

  const renderAnalytics = () => {
    if (!analytics) return null

    return (
      <div className="content-analytics">
        <h3>📊 Content Analytics</h3>
        <div className="analytics-grid">
          <div className="analytics-card">
            <div className="card-icon">
              <FileText size={24} />
            </div>
            <div className="card-content">
              <h4>Total Posts</h4>
              <div className="card-value">{analytics.totalPosts}</div>
            </div>
          </div>

          <div className="analytics-card">
            <div className="card-icon success">
              <CheckCircle size={24} />
            </div>
            <div className="card-content">
              <h4>Approved</h4>
              <div className="card-value">{analytics.approvedPosts}</div>
            </div>
          </div>

          <div className="analytics-card">
            <div className="card-icon pending">
              <Clock size={24} />
            </div>
            <div className="card-content">
              <h4>Pending Review</h4>
              <div className="card-value">{analytics.pendingPosts}</div>
            </div>
          </div>

          <div className="analytics-card">
            <div className="card-icon">
              <DollarSign size={24} />
            </div>
            <div className="card-content">
              <h4>Total Earnings</h4>
              <div className="card-value">₹{analytics.totalEarnings}</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const renderFilters = () => (
    <div className="content-filters">
      <div className="filter-group">
        <label>Status:</label>
        <select 
          value={filters.status} 
          onChange={(e) => handleFilterChange('status', e.target.value)}
        >
          <option value="">All Status</option>
          <option value="pending">Pending Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="filter-group">
        <label>Type:</label>
        <select 
          value={filters.postType} 
          onChange={(e) => handleFilterChange('postType', e.target.value)}
        >
          <option value="">All Types</option>
          <option value="review">Review</option>
          <option value="promotion">Promotion</option>
          <option value="collaboration">Collaboration</option>
        </select>
      </div>
    </div>
  )

  const renderPagination = () => {
    if (totalPages <= 1) return null

    return (
      <div className="content-pagination">
        <button 
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(prev => prev - 1)}
        >
          Previous
        </button>
        
        <span>Page {currentPage} of {totalPages}</span>
        
        <button 
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(prev => prev + 1)}
        >
          Next
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="content-dashboard">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading your content...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="content-dashboard">
      {/* Header */}
      <div className="content-header">
        <div className="header-content">
          <h1>📹 Content Management</h1>
          <p>Upload and manage your restaurant reviews and collaborations</p>
        </div>
        
        <button 
          className="add-content-btn"
          onClick={() => setShowContentForm(true)}
        >
          <Plus size={20} />
          Create Content
        </button>
      </div>

      {/* Analytics */}
      {renderAnalytics()}

      {/* Filters */}
      {renderFilters()}

      {/* Content Guidelines */}
      <div className="content-guidelines">
        <h3>📝 Content Guidelines</h3>
        <div className="guidelines-grid">
          <div className="guideline-item">
            <Video size={20} />
            <span>High-quality videos (1080p recommended)</span>
          </div>
          <div className="guideline-item">
            <FileText size={20} />
            <span>Honest and detailed reviews</span>
          </div>
          <div className="guideline-item">
            <CheckCircle size={20} />
            <span>Follow community standards</span>
          </div>
          <div className="guideline-item">
            <TrendingUp size={20} />
            <span>Engage with your audience</span>
          </div>
        </div>
      </div>

      {/* Content List */}
      <div className="content-section">
        <h2>Your Content</h2>
        
        {posts.length === 0 ? (
          <div className="empty-content">
            <Upload size={48} />
            <h3>No content yet</h3>
            <p>Start creating amazing content to showcase restaurants!</p>
            <button 
              className="create-first-content-btn"
              onClick={() => setShowContentForm(true)}
            >
              Create Your First Content
            </button>
          </div>
        ) : (
          <>
            <div className="content-grid">
              {posts.map(post => (
                <ContentCard
                  key={post.id}
                  post={post}
                  onEdit={(postData) => handleContentUpdate(post.id, postData)}
                  onDelete={() => handleContentDelete(post.id)}
                  getStatusIcon={getStatusIcon}
                  getStatusClass={getStatusClass}
                />
              ))}
            </div>
            
            {renderPagination()}
          </>
        )}
      </div>

      {/* Content Form Modal */}
      {showContentForm && (
        <div className="modal-overlay" onClick={() => setShowContentForm(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <ContentForm
              onSubmit={handleContentSubmit}
              onCancel={() => setShowContentForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default ContentDashboard
