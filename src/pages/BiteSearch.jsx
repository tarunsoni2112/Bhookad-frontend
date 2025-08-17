import React, { useState, useEffect } from 'react'
import { Search, Filter, MapPin, Hash, TrendingUp, Clock } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import { supabase } from '../lib/supabase'
import { useRecommendations } from '../hooks/useRecommendations'
import './BiteSearch.css'

const BiteSearch = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [activeTab, setActiveTab] = useState('discover') // discover, search, trending
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({
    location: '',
    foodType: '',
    userRole: ''
  })
  
  const { recommendations, loading: recLoading } = useRecommendations()

  const searchTabs = [
    { id: 'discover', label: 'Discover', icon: <TrendingUp size={18} /> },
    { id: 'search', label: 'Search', icon: <Search size={18} /> },
    { id: 'trending', label: 'Trending', icon: <Hash size={18} /> }
  ]

  const foodTypes = [
    'Street Food', 'North Indian', 'South Indian', 'Chinese', 'Italian',
    'Fast Food', 'Desserts', 'Beverages', 'Spicy', 'Sweet'
  ]

  const handleSearch = async (query = searchQuery) => {
    if (!query.trim()) return

    try {
      setLoading(true)
      
      // Search in posts content and food tags
      const { data: posts, error } = await supabase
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
        .or(`content.ilike.%${query}%,food_tags.cs.{${query}}`)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error

      // Search in users
      const { data: users, error: userError } = await supabase
        .from('users')
        .select('*')
        .or(`name.ilike.%${query}%,city.ilike.%${query}%`)
        .limit(20)

      if (userError) throw userError

      setSearchResults({
        posts: posts || [],
        users: users || []
      })

    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTrendingContent = async () => {
    try {
      setLoading(true)
      
      // Get trending hashtags
      const { data: posts, error } = await supabase
        .from('posts')
        .select('food_tags, likes_count, comments_count')
        .eq('is_active', true)
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

      if (error) throw error

      // Count tag frequency
      const tagCounts = {}
      posts?.forEach(post => {
        post.food_tags?.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + (post.likes_count + post.comments_count)
        })
      })

      const trendingTags = Object.entries(tagCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 20)
        .map(([tag, count]) => ({ tag, count }))

      setSearchResults({ trendingTags })

    } catch (error) {
      console.error('Trending error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    setSearchResults([])
    
    if (tabId === 'trending') {
      getTrendingContent()
    }
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const postTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now - postTime) / (1000 * 60))

    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h ago`
    
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d ago`
  }

  useEffect(() => {
    if (searchQuery.length > 2) {
      const debounceTimer = setTimeout(() => {
        handleSearch()
      }, 500)
      
      return () => clearTimeout(debounceTimer)
    }
  }, [searchQuery])

  return (
    <BiteLayout currentPage="search">
      <div className="bite-search">
        {/* Search Header */}
        <div className="search-header">
          <div className="search-tabs">
            {searchTabs.map(tab => (
              <button
                key={tab.id}
                className={`search-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => handleTabChange(tab.id)}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          {activeTab === 'search' && (
            <div className="search-input-container">
              <Search size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food, places, people..."
                className="search-input"
              />
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="search-content">
          {/* Discover Tab */}
          {activeTab === 'discover' && (
            <div className="discover-section">
              <h3>Recommended for You</h3>
              {recLoading ? (
                <div className="loading">Loading recommendations...</div>
              ) : recommendations.length > 0 ? (
                <div className="recommendations-grid">
                  {recommendations.slice(0, 10).map(post => (
                    <div key={post.id} className="recommendation-card">
                      <img src={post.image_url} alt="Food" className="rec-image" />
                      <div className="rec-content">
                        <div className="rec-user">
                          <img src={post.users?.avatar_url} alt={post.users?.name} />
                          <span>{post.users?.name}</span>
                        </div>
                        <p className="rec-text">{post.content.slice(0, 100)}...</p>
                        <div className="rec-tags">
                          {post.food_tags?.slice(0, 3).map(tag => (
                            <span key={tag} className="rec-tag">#{tag}</span>
                          ))}
                        </div>
                        <div className="rec-meta">
                          <span>❤️ {post.likes_count}</span>
                          <span>💬 {post.comments_count}</span>
                          <span className="rec-type">{post.recommendation_type}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-results">
                  <p>No recommendations yet. Interact with posts to get personalized suggestions!</p>
                </div>
              )}
            </div>
          )}

          {/* Search Results */}
          {activeTab === 'search' && (
            <div className="search-results">
              {loading ? (
                <div className="loading">Searching...</div>
              ) : searchResults.posts?.length > 0 || searchResults.users?.length > 0 ? (
                <>
                  {/* Posts Results */}
                  {searchResults.posts?.length > 0 && (
                    <div className="results-section">
                      <h4>Posts ({searchResults.posts.length})</h4>
                      <div className="posts-grid">
                        {searchResults.posts.map(post => (
                          <div key={post.id} className="search-post-card">
                            <img src={post.image_url} alt="Food" />
                            <div className="post-info">
                              <p>{post.content.slice(0, 80)}...</p>
                              <div className="post-meta">
                                <span>{post.users?.name}</span>
                                <span>{formatTimeAgo(post.created_at)}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Users Results */}
                  {searchResults.users?.length > 0 && (
                    <div className="results-section">
                      <h4>People ({searchResults.users.length})</h4>
                      <div className="users-grid">
                        {searchResults.users.map(user => (
                          <div key={user.id} className="search-user-card">
                            <img src={user.avatar_url || 'https://via.placeholder.com/50'} alt={user.name} />
                            <div className="user-info">
                              <h5>{user.name}</h5>
                              <p>{user.city}</p>
                              <span className={`role-badge ${user.role}`}>
                                {user.role === 'vendor' && '🏪 Vendor'}
                                {user.role === 'vlogger' && '🎥 Vlogger'}
                                {user.role === 'user' && '👤 User'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : searchQuery.length > 2 ? (
                <div className="no-results">
                  <p>No results found for "{searchQuery}"</p>
                </div>
              ) : (
                <div className="search-placeholder">
                  <Search size={48} />
                  <p>Search for food, places, or people</p>
                </div>
              )}
            </div>
          )}

          {/* Trending Tab */}
          {activeTab === 'trending' && (
            <div className="trending-section">
              <h3>Trending Food Tags</h3>
              {loading ? (
                <div className="loading">Loading trending...</div>
              ) : searchResults.trendingTags?.length > 0 ? (
                <div className="trending-tags">
                  {searchResults.trendingTags.map(({ tag, count }, index) => (
                    <div key={tag} className="trending-tag">
                      <span className="tag-rank">#{index + 1}</span>
                      <span className="tag-name">#{tag}</span>
                      <span className="tag-count">{count} interactions</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-results">
                  <p>No trending tags yet</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </BiteLayout>
  )
}

export default BiteSearch
