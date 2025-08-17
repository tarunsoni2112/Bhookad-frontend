import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Share, MoreHorizontal, MapPin, Clock } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import Stories from '../components/social/Stories'
import Comments from '../components/social/Comments'
import ReportModal from '../components/moderation/ReportModal'
import BlockUserModal from '../components/moderation/BlockUserModal'
import { usePosts } from '../hooks/usePosts'
import { useAuth } from '../contexts/AuthContext'
import './BiteHome.css'

const BiteHome = () => {
  const { user } = useAuth()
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

  // Mock data for fallback
  const mockPosts = [
    {
      id: 1,
      user: {
        name: 'Tarun Soni',
        avatar: 'https://via.placeholder.com/40',
        role: 'vendor'
      },
      content: 'Fresh Chole Bhature ready! 🍛 Come and taste the authentic flavors!',
      image: 'https://via.placeholder.com/500x400',
      likes: 24,
      comments: 8,
      timestamp: '2 hours ago',
      location: 'CP, Delhi'
    },
    {
      id: 2,
      user: {
        name: 'Food Explorer',
        avatar: 'https://via.placeholder.com/40',
        role: 'vlogger'
      },
      content: 'Just tried the most amazing momos! 🥟 The spice level is perfect and the vendor is super friendly!',
      image: 'https://via.placeholder.com/500x400',
      likes: 45,
      comments: 12,
      timestamp: '4 hours ago',
      location: 'Karol Bagh, Delhi'
    },
    {
      id: 3,
      user: {
        name: 'Street Food Lover',
        avatar: 'https://via.placeholder.com/40',
        role: 'user'
      },
      content: 'Found this hidden gem! Best pav bhaji in the area 🍞🍛',
      image: 'https://via.placeholder.com/500x400',
      likes: 18,
      comments: 5,
      timestamp: '6 hours ago',
      location: 'Lajpat Nagar, Delhi'
    }
  ]

  return (
    <BiteLayout currentPage="home">
      <div className="bite-home">
        {/* Stories Section */}
        <Stories />

        {/* Posts Feed */}
        <div className="bite-feed" style={{
          maxWidth: '470px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '2rem'
        }}>
          {loading && (
            <div className="bite-loading">
              <div className="loading-spinner"></div>
              <p>Loading delicious content...</p>
            </div>
          )}

          {error && (
            <div className="bite-error">
              <p>❌ {error}</p>
              <button onClick={() => window.location.reload()}>Retry</button>
            </div>
          )}

          {(posts.length > 0 ? posts : mockPosts).map(post => (
            <div key={post.id} className="bite-post" style={{
              background: 'white',
              border: '1px solid #dbdbdb',
              borderRadius: '8px',
              overflow: 'hidden',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              {/* Post Header */}
              <div className="post-header" style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderBottom: '1px solid #efefef'
              }}>
                <div
                  className="post-user"
                  onClick={() => navigate(`/bite/profile/${post.users?.id || post.user_id}`)}
                  style={{
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#f0f0f0',
                    border: '1px solid #dbdbdb'
                  }}>
                    {(post.users?.avatar_url || post.user?.avatar) ? (
                      <img
                        src={post.users?.avatar_url || post.user?.avatar}
                        alt={post.users?.name || post.user?.name}
                        className="user-avatar"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                    ) : null}
                    <div style={{
                      display: (post.users?.avatar_url || post.user?.avatar) ? 'none' : 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '100%',
                      height: '100%',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#FF6B35',
                      backgroundColor: '#fff3f0'
                    }}>
                      {(post.users?.name || post.user?.name) ?
                        (post.users?.name || post.user?.name).charAt(0).toUpperCase() :
                        '👤'}
                    </div>
                  </div>
                  <div className="user-info">
                    <h4 className="user-name">{post.users?.name || post.user?.name}</h4>
                    <div className="post-meta">
                      <span className="post-location">{post.location}</span>
                      <span className="post-time">
                        {post.created_at ? formatTimeAgo(post.created_at) : post.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
                <div className={`user-badge ${post.users?.role || post.user?.role}`}>
                  {(post.users?.role || post.user?.role) === 'vendor' && '🏪'}
                  {(post.users?.role || post.user?.role) === 'vlogger' && '🎥'}
                  {(post.users?.role || post.user?.role) === 'user' && '👤'}
                </div>
              </div>

              {/* Post Content - Instagram Style */}
              <div className="post-content" style={{
                padding: '12px 16px 8px',
                fontSize: '14px',
                lineHeight: '1.4',
                color: '#262626'
              }}>
                <p style={{ margin: 0 }}>{post.content}</p>
              </div>

              {/* Post Image - Instagram Style with Multiple Aspect Ratios */}
              {(post.image_url || post.image) && (
                <div className="post-image-container" style={{
                  width: '100%',
                  maxHeight: '500px',
                  overflow: 'hidden',
                  backgroundColor: '#000',
                  position: 'relative'
                }}>
                  <img
                    src={post.image_url || post.image}
                    alt="Food post"
                    style={{
                      width: '100%',
                      height: 'auto',
                      maxHeight: '500px',
                      objectFit: 'cover',
                      display: 'block',
                      aspectRatio: post.aspect_ratio || '1/1' // Default to square, supports 1:1, 4:5, 1.91:1
                    }}
                    onLoad={(e) => {
                      // Auto-detect aspect ratio if not provided
                      const img = e.target;
                      const ratio = img.naturalWidth / img.naturalHeight;

                      // Instagram's supported ratios
                      if (ratio >= 1.8) {
                        img.style.aspectRatio = '1.91/1'; // Landscape
                      } else if (ratio <= 0.9) {
                        img.style.aspectRatio = '4/5'; // Portrait
                      } else {
                        img.style.aspectRatio = '1/1'; // Square
                      }
                    }}
                  />
                </div>
              )}

              {/* Food Tags */}
              {post.food_tags && post.food_tags.length > 0 && (
                <div className="post-tags">
                  {post.food_tags.map((tag, index) => (
                    <span key={index} className="food-tag">#{tag}</span>
                  ))}
                </div>
              )}

              {/* Post Actions - Instagram Style */}
              <div className="post-actions" style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderTop: '1px solid #efefef'
              }}>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <button
                    className="action-btn like-btn"
                    onClick={() => likePost(post.id)}
                    title="Like this post"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '14px',
                      color: '#262626',
                      padding: '8px',
                      borderRadius: '8px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#f5f5f5'
                      e.target.style.transform = 'scale(1.05)'
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = 'transparent'
                      e.target.style.transform = 'scale(1)'
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>🤍</span>
                    <span style={{ fontWeight: '500' }}>{post.likes_count || post.likes || 0}</span>
                  </button>

                  <button
                    className="action-btn comment-btn"
                    onClick={() => setSelectedPostForComments(post.id)}
                    title="Comment on this post"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '14px',
                      color: '#262626',
                      padding: '8px',
                      borderRadius: '8px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#f5f5f5'
                      e.target.style.transform = 'scale(1.05)'
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = 'transparent'
                      e.target.style.transform = 'scale(1)'
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>💬</span>
                    <span style={{ fontWeight: '500' }}>{post.comments_count || post.comments || 0}</span>
                  </button>

                  <button
                    className="action-btn share-btn"
                    onClick={() => sharePost(post.id)}
                    title="Share this post"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '14px',
                      color: '#262626',
                      padding: '8px',
                      borderRadius: '8px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#f5f5f5'
                      e.target.style.transform = 'scale(1.05)'
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = 'transparent'
                      e.target.style.transform = 'scale(1)'
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>📤</span>
                    <span style={{ fontWeight: '500' }}>{post.shares_count || 0}</span>
                  </button>
                </div>

                {/* Save Button */}
                <button
                  className="action-btn save-btn"
                  onClick={() => console.log('Save post:', post.id)}
                  title="Save this post"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '20px',
                    color: '#262626',
                    padding: '8px',
                    borderRadius: '8px',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#f5f5f5'
                    e.target.style.transform = 'scale(1.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent'
                    e.target.style.transform = 'scale(1)'
                  }}
                >
                  🔖
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Loading indicator for infinite scroll */}
        <div className="bite-loading">
          <div className="loading-spinner"></div>
          <p>Loading more delicious content...</p>
        </div>

        {/* Comments Modal */}
        <Comments
          postId={selectedPostForComments}
          isOpen={!!selectedPostForComments}
          onClose={() => setSelectedPostForComments(null)}
        />
      </div>
    </BiteLayout>
  )
}

export default BiteHome
