import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapPin, Calendar, Heart, MessageCircle, Settings, Crown, BarChart3 } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import FollowButton from '../components/social/FollowButton'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useFollow } from '../hooks/useFollow'
import './UserProfile.css'

const UserProfile = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()

  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [stats, setStats] = useState({ posts: 0, followers: 0, following: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('posts')

  const { getFollowersCount, getFollowingCount } = useFollow()

  const isOwnProfile = currentUser?.id === userId

  // Debug: Force show dashboard button for testing
  console.log('🔍 Debug Info:')
  console.log('Current User ID:', currentUser?.id)
  console.log('Profile User ID:', userId)
  console.log('Is Own Profile:', isOwnProfile)
  console.log('Current User Object:', currentUser)



  const fetchProfile = async () => {
    try {
      setLoading(true)

      if (!userId) {
        setError('No user ID provided')
        setLoading(false)
        return
      }

      // Get user profile
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (profileError) {
        console.error('Profile error:', profileError)
        // Create mock profile if user not found
        const mockProfile = {
          id: userId,
          name: `Food Explorer ${userId.slice(0, 8)}`,
          role: Math.random() > 0.6 ? 'vendor' : Math.random() > 0.5 ? 'vlogger' : 'user',
          city: 'Delhi',
          bio: 'Food enthusiast exploring the best flavors in the city! 🍕🍜',
          avatar_url: `https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1507003211169-0a1dd7228f2d' : '1494790108755-2616c9c0e8e0'}?w=200`,
          created_at: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
          food_preferences: ['Indian', 'Street Food', 'Continental']
        }
        setProfile(mockProfile)
      } else {
        setProfile(profileData)
      }

      // Get user posts
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select(`
          *,
          users (
            id,
            name,
            avatar_url,
            role
          )
        `)
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (postsError) throw postsError
      setPosts(postsData || [])

      // Get stats
      const postsCount = postsData?.length || 0

      // Get real follower counts
      const [followersCount, followingCount] = await Promise.all([
        getFollowersCount(userId),
        getFollowingCount(userId)
      ])

      setStats({
        posts: postsCount,
        followers: followersCount,
        following: followingCount
      })

      // Real follow status will be handled by FollowButton component

    } catch (err) {
      console.error('Error fetching profile:', err)
      setError('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleFollowChange = (targetUserId, isNowFollowing) => {
    // Update followers count when follow status changes
    setStats(prev => ({
      ...prev,
      followers: isNowFollowing ? prev.followers + 1 : prev.followers - 1
    }))
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    })
  }

  const getRoleBadge = (role) => {
    const badges = {
      vendor: { icon: '🏪', label: 'Food Vendor', color: '#FF6B35' },
      vlogger: { icon: '🎥', label: 'Food Vlogger', color: '#f7931e' },
      homechef: { icon: '🏠', label: 'Home Chef', color: '#10B981' },
      user: { icon: '👤', label: 'Food Explorer', color: '#6b7280' }
    }
    return badges[role] || badges.user
  }

  useEffect(() => {
    if (userId) {
      fetchProfile()
    }
  }, [userId])

  if (loading) {
    return (
      <BiteLayout currentPage="profile">
        <div className="profile-loading">
          <div className="loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </BiteLayout>
    )
  }

  if (error || !profile) {
    return (
      <BiteLayout currentPage="profile">
        <div className="profile-error">
          <h2>Profile not found</h2>
          <p>{error || 'This user does not exist'}</p>
          <button onClick={() => navigate('/bite')} className="back-btn">
            Back to Feed
          </button>
        </div>
      </BiteLayout>
    )
  }

  const roleBadge = getRoleBadge(profile.role)

  return (
    <BiteLayout currentPage="profile">
      <div className="user-profile">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-cover">
            <div className="profile-avatar">
              <img
                src={profile.avatar_url || 'https://via.placeholder.com/120'}
                alt={profile.name}
              />
            </div>
          </div>

          <div className="profile-info">
            <div className="profile-main">
              <h1 className="profile-name">{profile.name}</h1>
              <div className="profile-role">
                <span className="role-badge" style={{ color: roleBadge.color }}>
                  {roleBadge.icon} {roleBadge.label}
                </span>
              </div>
            </div>

            <div className="profile-meta">
              {profile.city && (
                <div className="meta-item">
                  <MapPin size={16} />
                  <span>{profile.city}</span>
                </div>
              )}
              <div className="meta-item">
                <Calendar size={16} />
                <span>Joined {formatDate(profile.created_at)}</span>
              </div>
            </div>

            {/* Food Preferences */}
            {profile.food_preferences && profile.food_preferences.length > 0 && (
              <div className="food-preferences">
                <h4>Food Interests:</h4>
                <div className="preferences-tags">
                  {profile.food_preferences.map((pref, index) => (
                    <span key={index} className="pref-tag">#{pref}</span>
                  ))}
                </div>
              </div>
            )}



            {/* Stats */}
            <div className="profile-stats">
              <div className="stat-item">
                <span className="stat-number">{stats.posts}</span>
                <span className="stat-label">Posts</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{stats.followers}</span>
                <span className="stat-label">Followers</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{stats.following}</span>
                <span className="stat-label">Following</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="profile-actions">
              {/* Always show dashboard button for now - TESTING */}
              <button className="action-btn edit-btn">
                <Settings size={18} />
                Edit Profile
              </button>
              <button
                className="action-btn dashboard-btn"
                onClick={() => {
                  console.log('✅ Dashboard button clicked! User role:', profile.role)
                  const role = profile.role || 'user'
                  if (role === 'vendor') {
                    navigate('/bite/vendor-dashboard')
                  } else if (role === 'vlogger') {
                    navigate('/bite/vlogger-dashboard')
                  } else if (role === 'homechef') {
                    navigate('/bite/homechef-dashboard')
                  } else {
                    navigate('/bite/user-dashboard')
                  }
                }}
                style={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white',
                  fontWeight: 'bold'
                }}
              >
                <BarChart3 size={18} />
                Dashboard
              </button>

              {isOwnProfile ? (
                <>
                  <button
                    className="action-btn subscription-btn"
                    onClick={() => navigate('/bite/subscription')}
                  >
                    <Crown size={18} />
                    Upgrade
                  </button>
                </>
              ) : (
                <>
                  <FollowButton
                    targetUserId={userId}
                    targetUserName={profile?.name}
                    size="medium"
                    variant="primary"
                    onFollowChange={handleFollowChange}
                  />
                  <button
                    className="action-btn message-btn"
                    onClick={() => navigate('/bite/messages')}
                  >
                    <MessageCircle size={18} />
                    Message
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="profile-tabs">
          <button
            className={`tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            Posts ({stats.posts})
          </button>
          <button
            className={`tab-btn ${activeTab === 'liked' ? 'active' : ''}`}
            onClick={() => setActiveTab('liked')}
          >
            Liked
          </button>
        </div>

        {/* Content Area */}
        <div className="profile-content">
          {activeTab === 'posts' && (
            <div className="posts-grid">
              {posts.length > 0 ? (
                posts.map(post => (
                  <div key={post.id} className="profile-post">
                    <img src={post.image_url} alt="Post" />
                    <div className="post-overlay">
                      <div className="post-stats">
                        <span><Heart size={16} /> {post.likes_count}</span>
                        <span><MessageCircle size={16} /> {post.comments_count}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-posts">
                  <p>No posts yet</p>
                  {isOwnProfile && (
                    <button
                      onClick={() => navigate('/bite/create')}
                      className="create-first-post"
                    >
                      Create your first post
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'liked' && (
            <div className="liked-posts">
              <p>Liked posts feature coming soon!</p>
            </div>
          )}
        </div>
      </div>
    </BiteLayout>
  )
}

export default UserProfile
