import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapPin, Calendar, Heart, MessageCircle, Settings, BarChart3, Search, Bell, User, Home, Plus } from 'lucide-react'
import FollowButton from '../components/social/FollowButton'
import Dock from '../components/ui/Dock'
import ProfileSidebar from '../components/profile/ProfileSidebar'
import EditProfileModal from '../components/profile/EditProfileModal'
import SettingsModal from '../components/profile/SettingsModal'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useFollow } from '../hooks/useFollow'
import './ModernUserProfile.css'

const ModernUserProfile = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()
  
  // YOUR REAL DATA from database
  const [profile, setProfile] = useState({
    id: '12e60606-ac74-4602-a2f0-478934d1046b',
    email: 'tarunsoni8817618281@gmail.com',
    name: 'Tarun Soni',
    phone: '+91-9876543210',
    city: 'Delhi',
    role: 'user',
    bio: 'Food enthusiast exploring the best flavors in Delhi! 🍕🍜',
    avatar_url: null,
    food_preferences: ['Indian', 'Street Food', 'Continental'],
    profile_completed: true,
    created_at: '2025-07-20T15:09:53.95912+00:00'
  })
  const [posts, setPosts] = useState([])
  const [stats, setStats] = useState({ posts: 0, followers: 0, following: 0 })
  const [loading, setLoading] = useState(false) // Start with false to show profile immediately
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('posts')
  const [showEditModal, setShowEditModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)

  const { getFollowersCount, getFollowingCount } = useFollow()
  const isOwnProfile = currentUser?.id === userId

  // Profile update handler
  const handleProfileUpdate = (updatedProfile) => {
    setProfile(updatedProfile)
  }

  // Dock navigation items (same as feed)
  const dockItems = [
    {
      icon: <Home size={20} />,
      label: 'Home',
      onClick: () => navigate('/bite'),
      active: false
    },
    {
      icon: <Search size={20} />,
      label: 'Search',
      onClick: () => navigate('/bite/search'),
      active: false
    },
    {
      icon: <Plus size={20} />,
      label: 'Create',
      onClick: () => navigate('/bite/create'),
      active: false
    },
    {
      icon: <Heart size={20} />,
      label: 'Activity',
      onClick: () => navigate('/bite/activity'),
      active: false
    },
    {
      icon: <User size={20} />,
      label: 'Profile',
      onClick: () => navigate(`/bite/profile/${currentUser?.id}`),
      active: true
    }
  ]

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric'
    })
  }

  const fetchProfile = async () => {
    try {
      const profileUserId = userId || currentUser?.id
      console.log('🔄 Fetching profile for:', profileUserId)

      if (!profileUserId) {
        console.log('❌ No user ID available')
        setLoading(false)
        return
      }

      // Try to fetch real profile first
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', profileUserId)
        .single()

      console.log('📊 Profile response:', { profileData, profileError })

      if (profileData) {
        console.log('✅ Profile found:', profileData)
        setProfile(profileData)
      } else {
        console.log('❌ No profile found, creating mock profile')
        // Create mock profile if not found
        const mockProfile = {
          id: profileUserId,
          name: 'Tarun Soni',
          role: 'user',
          city: 'Delhi',
          bio: 'Food enthusiast exploring the best flavors in Delhi! 🍕🍜',
          avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
          created_at: new Date().toISOString(),
          food_preferences: ['Indian', 'Street Food', 'Continental']
        }
        setProfile(mockProfile)
      }

      // Fetch real user posts
      const { data: postsData } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', profileUserId)
        .order('created_at', { ascending: false })

      console.log('📝 Posts response:', postsData)

      if (postsData && postsData.length > 0) {
        // Use real posts data without fake counts
        setPosts(postsData)
      } else {
        setPosts([])
      }

      // Fetch real followers count (handle if follows table doesn't exist)
      let followersCount = 0
      let followingCount = 0

      try {
        const { count: realFollowersCount } = await supabase
          .from('follows')
          .select('*', { count: 'exact', head: true })
          .eq('following_id', profileUserId)

        const { count: realFollowingCount } = await supabase
          .from('follows')
          .select('*', { count: 'exact', head: true })
          .eq('follower_id', profileUserId)

        followersCount = realFollowersCount || 0
        followingCount = realFollowingCount || 0
      } catch (followError) {
        console.log('⚠️ Follows table not found, using 0 counts')
      }

      // Set real stats
      setStats({
        posts: postsData?.length || 0,
        followers: followersCount,
        following: followingCount
      })

      console.log('✅ Real stats set:', {
        posts: postsData?.length || 0,
        followers: followersCount,
        following: followingCount
      })

      console.log('✅ Profile fetch complete')

    } catch (error) {
      console.error('❌ Error fetching profile:', error)
      setError('Failed to load profile')
    } finally {
      console.log('✅ Setting loading to false')
      setLoading(false)
    }
  }

  const handleFollowChange = () => {
    fetchProfile() // Refresh to update follower count
  }

  useEffect(() => {
    if (userId || currentUser?.id) {
      fetchProfile()
    }
  }, [userId, currentUser])

  if (loading) {
    return (
      <div className="modern-user-profile-fullscreen">
        <div className="profile-loading-modern">
          <div className="loading-spinner-modern"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="modern-user-profile-fullscreen">
        <div className="profile-error-modern">
          <h2>Profile not found</h2>
          <p>{error || 'This user does not exist'}</p>
          <button onClick={() => navigate('/bite')} className="back-btn-modern">
            Back to Feed
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="modern-user-profile-fullscreen profile-with-sidebar">
      {/* Feed Header - Same as BiteLayout */}
      <header className="bite-header">
        <div className="bite-header-content">
          {/* Logo Section */}
          <div className="bite-logo" onClick={() => navigate('/')}>
            <div className="logo-icon">🍛</div>
            <div className="logo-text">
              <h1 className="brand-name">Bhookad</h1>
              <span className="bite-tagline">Bite</span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bite-search-bar">
            <input
              type="text"
              placeholder="Search food, vendors, vloggers..."
              className="search-input"
            />
            <button className="search-btn">
              <Search size={18} />
            </button>
          </div>

          {/* Header Actions */}
          <div className="bite-header-actions">
            <button className="bite-header-btn">
              <Heart size={20} />
            </button>
            <button className="bite-header-btn">
              <Bell size={20} />
            </button>
            <button
              className="bite-header-btn"
              onClick={() => navigate(`/bite/profile/${currentUser?.id}`)}
            >
              <User size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Instagram-Style Profile Layout - Centered with proper spacing */}
      <div className="w-full max-w-4xl mx-auto profile-container-spacing">
        {/* Profile Header */}
        <header className="flex items-center profile-header-spacing">
          <div className="w-1/3 flex justify-center">
            {profile?.avatar_url ? (
              <img
                className="w-24 h-24 md:w-36 md:h-36 rounded-full object-cover border-4 border-orange-500"
                src={profile.avatar_url}
                alt="User Profile"
                style={{ borderRadius: '50%' }}
              />
            ) : (
              <div className="profile-avatar-gradient">
                <span className="profile-avatar-letter">
                  {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
            )}
          </div>
          <div className="w-2/3 space-y-3 md:space-y-4">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl text-zinc-800">@{profile?.email?.split('@')[0] || 'user'}</h2>
              {isOwnProfile ? (
                <>
                  <button
                    className="font-semibold text-sm bg-zinc-200 px-4 py-1.5 rounded-lg hover:bg-zinc-300"
                    onClick={() => setShowEditModal(true)}
                  >
                    Edit Profile
                  </button>
                  <button
                    className="font-semibold text-sm bg-green-600 text-white px-4 py-1.5 rounded-lg hover:bg-green-700 flex items-center gap-2"
                    onClick={() => {
                      const choice = prompt('Choose dashboard:\n0 for Vendor Dashboard\n1 for Vlogger Dashboard');
                      if (choice === '0') {
                        window.open('https://vendor-kohl.vercel.app/', '_blank');
                      } else if (choice === '1') {
                        window.open('https://vlogger-dashboard.vercel.app/', '_blank');
                      }
                    }}
                  >
                    <BarChart3 className="w-4 h-4"/>
                    Dashboard
                  </button>
                  <button
                    className="p-2 rounded-lg hover:bg-zinc-200"
                    onClick={() => setShowSettingsModal(true)}
                  >
                    <Settings className="w-5 h-5"/>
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
                    className="p-2 rounded-lg hover:bg-zinc-200"
                    onClick={() => navigate('/bite/messages')}
                  >
                    <MessageCircle className="w-5 h-5"/>
                  </button>
                </>
              )}
            </div>
            <div className="hidden md:flex justify-start gap-8">
              <div className="text-center">
                <p className="font-bold text-lg text-zinc-800">{stats.posts}</p>
                <p className="text-sm text-zinc-500">Posts</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg text-zinc-800">{stats.followers}</p>
                <p className="text-sm text-zinc-500">Followers</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg text-zinc-800">{stats.following}</p>
                <p className="text-sm text-zinc-500">Following</p>
              </div>
            </div>
            <div>
              <h1 className="font-bold text-zinc-900">{profile?.name || 'User'}</h1>
              <p className="text-zinc-600 text-sm">
                {profile?.bio || 'Street food enthusiast! Exploring new flavors daily! 🌮🍕'}
              </p>
              {profile?.city && (
                <p className="text-zinc-500 text-xs mt-1">
                  📍 {profile.city}
                </p>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Stats */}
        <div className="md:hidden flex justify-around py-2 border-y border-zinc-200">
          <div className="text-center">
            <p className="font-bold text-lg text-zinc-800">{stats.posts}</p>
            <p className="text-sm text-zinc-500">Posts</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg text-zinc-800">{stats.followers}</p>
            <p className="text-sm text-zinc-500">Followers</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg text-zinc-800">{stats.following}</p>
            <p className="text-sm text-zinc-500">Following</p>
          </div>
        </div>



        {/* Divider Line Above Tabs - SUPER FORCE VISIBLE */}
        <div className="profile-divider-line" style={{
          borderTop: '2px solid #9ca3af !important',
          margin: '1.5rem 1rem !important',
          height: '2px !important',
          width: 'calc(100% - 2rem) !important',
          backgroundColor: '#9ca3af !important',
          display: 'block !important',
          visibility: 'visible !important',
          opacity: '1 !important'
        }}></div>

        {/* Tabs Section - Clean Background */}
        <div className="bg-white">
          <div className="flex justify-center">
            <button
              onClick={() => setActiveTab('posts')}
              className={`flex-1 md:flex-none md:px-8 py-3 flex items-center justify-center gap-2 text-sm font-semibold transition-colors uppercase tracking-wider ${
                activeTab === 'posts' ? 'text-orange-600 border-b-2 border-orange-500' : 'text-zinc-500 hover:text-orange-500'
              }`}
            >
              <MessageCircle className="w-5 h-5"/>
              <span className="hidden md:inline">POSTS</span>
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex-1 md:flex-none md:px-8 py-3 flex items-center justify-center gap-2 text-sm font-semibold transition-colors uppercase tracking-wider ${
                activeTab === 'saved' ? 'text-orange-600 border-b-2 border-orange-500' : 'text-zinc-500 hover:text-orange-500'
              }`}
            >
              <Heart className="w-5 h-5"/>
              <span className="hidden md:inline">SAVED</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-1 md:p-4">
            {activeTab === 'posts' && (
              <div className="grid grid-cols-3 gap-1 md:gap-4">
                {posts.length > 0 ? (
                  posts.map(post => (
                    <div key={post.id} className="relative bg-zinc-200 group aspect-square">
                      <img
                        className="w-full h-full object-cover"
                        src={post.image_url}
                        alt="User post"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="flex items-center space-x-4 text-white font-bold">
                          <span className="flex items-center">
                            <Heart className="w-5 h-5 mr-1" fill="white"/>
                            {post.likes_count || 0}
                          </span>
                          <span className="flex items-center">
                            <MessageCircle className="w-5 h-5 mr-1" fill="white"/>
                            {post.comments_count || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-posts-container">
                    {/* Camera Icon with Orange Background - FORCE CENTER */}
                    <div className="flex items-center justify-center w-20 h-20 bg-orange-100 rounded-2xl mb-6">
                      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ff6f0f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-camera-icon lucide-camera">
                        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
                        <circle cx="12" cy="13" r="3"/>
                      </svg>
                    </div>

                    {/* Title - More Space Below */}
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">No Posts Yet</h3>

                    {/* Subtitle - FORCE SPACING */}
                    <p className="text-gray-600 text-spacing-fix">Start sharing your food adventures!</p>

                    {/* Create Button - Force Orange Color */}
                    {isOwnProfile && (
                      <button
                        onClick={() => navigate('/bite/create')}
                        style={{ backgroundColor: '#ff6f0f', color: 'white' }}
                        className="px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity duration-200"
                      >
                        Create your first post
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'saved' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="col-span-2 md:col-span-3 text-center py-12">
                  <div className="text-6xl mb-4">🔖</div>
                  <h3 className="text-xl font-bold text-zinc-800 mb-2">No saved posts yet</h3>
                  <p className="text-zinc-600">Your saved posts will appear here</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Dock Navigation - Same as Feed */}
      <div className="bite-dock-container">
        <Dock
          items={dockItems}
          panelHeight={68}
          baseItemSize={50}
          magnification={70}
          spring={{ mass: 0.03, stiffness: 400, damping: 18 }}
          distance={120}
        />
      </div>

      {/* Right Sidebar - Only on Profile Page */}
      <ProfileSidebar currentUser={currentUser} />

      {/* Modals */}
      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        profile={profile}
        onProfileUpdate={handleProfileUpdate}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />
    </div>
  )
}

export default ModernUserProfile
