import React, { useState } from 'react'
import { 
  Play, 
  Eye, 
  Edit, 
  Trash2, 
  ExternalLink,
  MapPin,
  Calendar,
  DollarSign,
  MessageSquare,
  MoreHorizontal,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'

const ContentCard = ({ 
  post, 
  onEdit, 
  onDelete, 
  getStatusIcon, 
  getStatusClass 
}) => {
  const [showMenu, setShowMenu] = useState(false)
  const [showFullDescription, setShowFullDescription] = useState(false)

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getPostTypeLabel = (type) => {
    switch (type) {
      case 'review':
        return 'Review'
      case 'promotion':
        return 'Promotion'
      case 'collaboration':
        return 'Collaboration'
      default:
        return 'Content'
    }
  }

  const getPostTypeClass = (type) => {
    switch (type) {
      case 'review':
        return 'type-review'
      case 'promotion':
        return 'type-promotion'
      case 'collaboration':
        return 'type-collaboration'
      default:
        return 'type-default'
    }
  }

  const renderContentPreview = () => {
    if (post.screenshot_url) {
      return (
        <div className="content-preview">
          <img src={post.screenshot_url} alt={post.title} />
          {post.content_url && (
            <div className="play-overlay">
              <Play size={24} fill="white" />
            </div>
          )}
        </div>
      )
    } else if (post.content_url) {
      // Try to extract thumbnail from YouTube URL
      const youtubeMatch = post.content_url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
      if (youtubeMatch) {
        const videoId = youtubeMatch[1]
        return (
          <div className="content-preview">
            <img 
              src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`} 
              alt={post.title}
              onError={(e) => {
                e.target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
              }}
            />
            <div className="play-overlay">
              <Play size={24} fill="white" />
            </div>
          </div>
        )
      }
    }

    return (
      <div className="content-preview placeholder">
        <Play size={48} />
        <span>No Preview</span>
      </div>
    )
  }

  const renderActionMenu = () => (
    <div className={`action-menu ${showMenu ? 'open' : ''}`}>
      <button 
        className="menu-trigger"
        onClick={() => setShowMenu(!showMenu)}
      >
        <MoreHorizontal size={16} />
      </button>
      
      {showMenu && (
        <div className="menu-dropdown">
          {post.status === 'pending' && (
            <button onClick={() => onEdit(post)}>
              <Edit size={14} />
              Edit Content
            </button>
          )}
          
          {post.content_url && (
            <button onClick={() => window.open(post.content_url, '_blank')}>
              <ExternalLink size={14} />
              View Original
            </button>
          )}
          
          <button onClick={() => onDelete(post.id)} className="danger">
            <Trash2 size={14} />
            Delete Content
          </button>
        </div>
      )}
    </div>
  )

  const description = post.description || ''
  const isLongDescription = description.length > 150
  const displayDescription = showFullDescription || !isLongDescription 
    ? description 
    : description.substring(0, 150) + '...'

  return (
    <div className="content-card">
      {/* Content Preview */}
      {renderContentPreview()}

      {/* Content Info */}
      <div className="content-info">
        <div className="content-header">
          <div className="content-meta">
            <span className={`post-type ${getPostTypeClass(post.post_type)}`}>
              {getPostTypeLabel(post.post_type)}
            </span>
            <div className={`status-badge ${getStatusClass(post.status)}`}>
              {getStatusIcon(post.status)}
              <span>{post.status}</span>
            </div>
          </div>
          {renderActionMenu()}
        </div>

        <h3 className="content-title">{post.title}</h3>

        {/* Vendor Info */}
        {post.vendors && (
          <div className="vendor-info">
            <MapPin size={14} />
            <span>{post.vendors.business_name}</span>
            {post.vendors.location_city && (
              <span className="location">• {post.vendors.location_city}</span>
            )}
          </div>
        )}

        {/* Description */}
        {description && (
          <div className="content-description">
            <p>{displayDescription}</p>
            {isLongDescription && (
              <button 
                className="read-more-btn"
                onClick={() => setShowFullDescription(!showFullDescription)}
              >
                {showFullDescription ? 'Show Less' : 'Read More'}
              </button>
            )}
          </div>
        )}

        {/* Admin Notes (if rejected) */}
        {post.status === 'rejected' && post.admin_notes && (
          <div className="admin-notes">
            <h4>Admin Feedback:</h4>
            <p>{post.admin_notes}</p>
          </div>
        )}

        {/* Content Stats */}
        <div className="content-stats">
          <div className="stat-item">
            <Calendar size={14} />
            <span>{formatDate(post.created_at)}</span>
          </div>
          
          {post.earnings > 0 && (
            <div className="stat-item earnings">
              <DollarSign size={14} />
              <span>₹{post.earnings}</span>
            </div>
          )}

          {post.engagement_metrics && (
            <>
              {post.engagement_metrics.views > 0 && (
                <div className="stat-item">
                  <Eye size={14} />
                  <span>{post.engagement_metrics.views}</span>
                </div>
              )}
              
              {post.engagement_metrics.comments > 0 && (
                <div className="stat-item">
                  <MessageSquare size={14} />
                  <span>{post.engagement_metrics.comments}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="content-actions">
          {post.content_url && (
            <button 
              className="action-btn primary"
              onClick={() => window.open(post.content_url, '_blank')}
            >
              <ExternalLink size={16} />
              View Content
            </button>
          )}
          
          {post.status === 'pending' && (
            <button 
              className="action-btn secondary"
              onClick={() => onEdit(post)}
            >
              <Edit size={16} />
              Edit
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ContentCard
