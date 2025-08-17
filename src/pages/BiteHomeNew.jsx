import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Share, MoreHorizontal, MapPin, Clock } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import Stories from '../components/social/Stories'
import Comments from '../components/social/Comments'
import { usePosts } from '../hooks/usePosts'
import './BiteHomeNew.css'

const BiteHomeNew = () => {
  console.log("🔥🔥🔥 BITEHOMENEW COMPONENT LOADING! 🔥🔥🔥")
  const { posts, loading, error, likePost, sharePost, formatTimeAgo } = usePosts()
  const [selectedPostForComments, setSelectedPostForComments] = useState(null)
  const [activeFilter, setActiveFilter] = useState('trending')
  const navigate = useNavigate()

  // Filter tabs
  const filterTabs = [
    { id: 'trending', label: 'Trending', icon: '🔥' },
    { id: 'nearby', label: 'Nearby', icon: '📍' },
    { id: 'latest', label: 'Latest', icon: '⏰' },
    { id: 'following', label: 'Following', icon: '👥' }
  ]



  return (
    <BiteLayout currentPage="home">
      <div className="bite-home-modern">
        {/* Filter Tabs */}
        <div className="filter-tabs">
          {filterTabs.map(tab => (
            <button
              key={tab.id}
              className={`filter-tab ${activeFilter === tab.id ? 'active' : ''}`}
              onClick={() => setActiveFilter(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Stories Section */}
        <div className="stories-container">
          <h1 style={{color: 'red', fontSize: '50px'}}>🔥 TEST CHANGES WORKING! 🔥</h1>
          <Stories />
        </div>

        {/* Posts Feed */}
        <div className="modern-posts-feed" style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '2rem',
          maxWidth: '470px',
          margin: '0 auto',
          background: 'yellow',
          padding: '20px',
          border: '5px solid red'
        }}>
          {posts.map((post) => (
            <div key={post.id} className="modern-post-card" style={{
              background: 'blue',
              border: '3px solid green',
              borderRadius: '8px',
              overflow: 'hidden'
            }}>
              {/* Post Header */}
              <div className="modern-post-header">
                <div className="post-user-info">
                  <img
                    src={post.users?.avatar_url || post.user?.avatar || 'https://via.placeholder.com/40'}
                    alt={post.users?.name || post.user?.name}
                    className="modern-user-avatar"
                  />
                  <div className="user-details">
                    <h4 className="modern-user-name">
                      {post.users?.name || post.user?.name}
                      {(post.users?.role || post.user?.role) === 'vendor' && (
                        <span className="verified-badge">✓</span>
                      )}
                    </h4>
                    <div className="post-metadata">
                      <MapPin size={12} />
                      <span className="location">{post.location}</span>
                      <Clock size={12} />
                      <span className="timestamp">
                        {post.created_at ? formatTimeAgo(post.created_at) : post.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
                <button className="post-options">
                  <MoreHorizontal size={20} />
                </button>
              </div>

              {/* Post Content */}
              <div className="modern-post-content">
                <p className="post-text">{post.content}</p>
                {(post.image_url || post.image) && (
                  <div className="post-image-container">
                    <img
                      src={post.image_url || post.image}
                      alt="Post content"
                      className="modern-post-image"
                    />
                  </div>
                )}
              </div>

              {/* Post Actions */}
              <div className="modern-post-actions">
                <button 
                  className={`modern-action-btn like-btn ${post.user_has_liked ? 'liked' : ''}`}
                  onClick={() => likePost(post.id)}
                >
                  <Heart size={20} fill={post.user_has_liked ? '#ff3040' : 'none'} />
                  <span>{post.likes || 0}</span>
                </button>
                <button 
                  className="modern-action-btn comment-btn"
                  onClick={() => setSelectedPostForComments(post)}
                >
                  <MessageCircle size={20} />
                  <span>{post.comments || 0}</span>
                </button>
                <button 
                  className="modern-action-btn share-btn"
                  onClick={() => sharePost(post.id)}
                >
                  <Share size={20} />
                  <span>Share</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="modern-loading-state">
            <div className="loading-spinner"></div>
            <p>Loading delicious posts...</p>
          </div>
        )}

        {/* Comments Modal */}
        {selectedPostForComments && (
          <Comments
            post={selectedPostForComments}
            onClose={() => setSelectedPostForComments(null)}
          />
        )}
      </div>
    </BiteLayout>
  )
}

export default BiteHomeNew
