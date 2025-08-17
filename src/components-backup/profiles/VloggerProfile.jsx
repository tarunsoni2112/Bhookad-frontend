import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { 
  Users, 
  Eye, 
  Video, 
  DollarSign, 
  Star, 
  MapPin,
  Calendar,
  ExternalLink,
  Award,
  TrendingUp,
  CheckCircle,
  Play,
  Instagram,
  Youtube,
  Facebook
} from 'lucide-react'
import Header from '../Header'
import Footer from '../Footer'
import './VloggerProfile.css'

const VloggerProfile = () => {
  const { id } = useParams()
  const [vlogger, setVlogger] = useState(null)
  const [posts, setPosts] = useState([])
  const [collaborations, setCollaborations] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchVloggerData()
  }, [id])

  const fetchVloggerData = async () => {
    try {
      // Dummy data for testing
      const dummyVlogger = {
        id: id,
        name: "FoodieExplorer",
        username: "@foodie_explorer",
        bio: "Food enthusiast exploring Delhi's hidden gems 🍛 | 85K+ foodies following my journey | Authentic reviews & honest opinions",
        location: "New Delhi, India",
        followers: 85000,
        total_views: 2500000,
        total_videos: 156,
        total_earnings: 45000,
        verification_status: "verified",
        join_date: "2022-03-15",
        avatar: "/api/placeholder/150/150",
        cover_image: "/api/placeholder/800/300",
        platforms: [
          { name: "youtube", followers: "45K", url: "https://youtube.com/@foodie_explorer" },
          { name: "instagram", followers: "32K", url: "https://instagram.com/foodie_explorer" },
          { name: "facebook", followers: "8K", url: "https://facebook.com/foodie.explorer" }
        ],
        specialties: ["Street Food", "North Indian", "Food Reviews", "Hidden Gems"],
        achievements: [
          { title: "Top Food Reviewer", description: "Most helpful reviews in 2023" },
          { title: "Rising Star", description: "Fastest growing food channel" },
          { title: "Community Favorite", description: "Highest engagement rate" }
        ]
      }

      const dummyPosts = [
        {
          id: 1,
          title: "Hidden Gem in CP - Sharma Ji Ka Dhaba Review",
          description: "Found this amazing place serving authentic North Indian food...",
          platform: "youtube",
          url: "https://youtube.com/watch?v=test123",
          thumbnail: "/api/placeholder/300/180",
          views: 12500,
          likes: 890,
          posted_date: "2024-01-12",
          status: "approved",
          payout: 250,
          vendor: { name: "Sharma Ji Ka Dhaba", location: "Connaught Place" }
        },
        {
          id: 2,
          title: "Best Butter Chicken in Delhi? 🔥",
          description: "Testing the viral butter chicken everyone's talking about...",
          platform: "instagram",
          url: "https://instagram.com/p/test456",
          thumbnail: "/api/placeholder/300/180",
          views: 8200,
          likes: 654,
          posted_date: "2024-01-05",
          status: "approved",
          payout: 180,
          vendor: { name: "Delhi Darbar", location: "Khan Market" }
        },
        {
          id: 3,
          title: "Street Food Challenge - 5 Places in 1 Day",
          description: "Epic street food crawl across Old Delhi...",
          platform: "youtube",
          url: "https://youtube.com/watch?v=test789",
          thumbnail: "/api/placeholder/300/180",
          views: 25000,
          likes: 1200,
          posted_date: "2023-12-28",
          status: "approved",
          payout: 400,
          vendor: { name: "Multiple Vendors", location: "Old Delhi" }
        }
      ]

      const dummyCollaborations = [
        {
          id: 1,
          vendor_name: "Sharma Ji Ka Dhaba",
          vendor_location: "Connaught Place",
          collaboration_date: "2024-01-12",
          posts_count: 2,
          total_earnings: 430,
          status: "completed"
        },
        {
          id: 2,
          vendor_name: "Mumbai Chaat Corner",
          vendor_location: "Karol Bagh",
          collaboration_date: "2024-01-08",
          posts_count: 1,
          total_earnings: 200,
          status: "completed"
        }
      ]

      setVlogger(dummyVlogger)
      setPosts(dummyPosts)
      setCollaborations(dummyCollaborations)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching vlogger data:', error)
      setLoading(false)
    }
  }

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'youtube': return <Youtube size={16} />
      case 'instagram': return <Instagram size={16} />
      case 'facebook': return <Facebook size={16} />
      default: return <Video size={16} />
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading vlogger profile...</p>
        </div>
      </div>
    )
  }

  if (!vlogger) {
    return (
      <div className="error-container">
        <h2>Vlogger not found</h2>
        <p>The vlogger profile you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary">Go Home</Link>
      </div>
    )
  }

  const renderOverview = () => (
    <div className="profile-overview">
      <div className="vlogger-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>{vlogger.followers.toLocaleString()}</h3>
            <p>Total Followers</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <Eye size={24} />
          </div>
          <div className="stat-info">
            <h3>{(vlogger.total_views / 1000000).toFixed(1)}M</h3>
            <p>Total Views</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <Video size={24} />
          </div>
          <div className="stat-info">
            <h3>{vlogger.total_videos}</h3>
            <p>Videos Created</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <h3>₹{vlogger.total_earnings.toLocaleString()}</h3>
            <p>Total Earnings</p>
          </div>
        </div>
      </div>

      <div className="vlogger-details">
        <div className="details-section">
          <h3>About</h3>
          <p>{vlogger.bio}</p>
        </div>

        <div className="details-section">
          <h3>Specialties</h3>
          <div className="specialties-list">
            {vlogger.specialties.map((specialty, index) => (
              <span key={index} className="specialty-tag">
                {specialty}
              </span>
            ))}
          </div>
        </div>

        <div className="details-section">
          <h3>Social Media</h3>
          <div className="social-platforms">
            {vlogger.platforms.map((platform, index) => (
              <a key={index} href={platform.url} target="_blank" rel="noopener noreferrer" className="platform-link">
                {getPlatformIcon(platform.name)}
                <span className="platform-name">{platform.name}</span>
                <span className="platform-followers">{platform.followers} followers</span>
              </a>
            ))}
          </div>
        </div>

        <div className="details-section">
          <h3>Achievements</h3>
          <div className="achievements-list">
            {vlogger.achievements.map((achievement, index) => (
              <div key={index} className="achievement-item">
                <div className="achievement-icon">
                  <Award size={20} />
                </div>
                <div className="achievement-content">
                  <h4>{achievement.title}</h4>
                  <p>{achievement.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  const renderPosts = () => (
    <div className="posts-section">
      <div className="posts-header">
        <h3>Content Portfolio</h3>
        <div className="posts-stats">
          <span>{posts.length} posts</span>
          <span>₹{posts.reduce((sum, post) => sum + (post.payout || 0), 0)} earned</span>
        </div>
      </div>

      <div className="posts-grid">
        {posts.map(post => (
          <div key={post.id} className="post-card">
            <div className="post-thumbnail">
              <img src={post.thumbnail} alt={post.title} />
              <div className="platform-badge">
                {getPlatformIcon(post.platform)}
                {post.platform}
              </div>
              <div className="play-overlay">
                <Play size={24} />
              </div>
            </div>
            <div className="post-content">
              <h4>{post.title}</h4>
              <p className="post-description">{post.description}</p>
              <div className="post-vendor">
                <MapPin size={14} />
                <span>{post.vendor.name}, {post.vendor.location}</span>
              </div>
              <div className="post-stats">
                <div className="stat-item">
                  <Eye size={14} />
                  <span>{post.views.toLocaleString()} views</span>
                </div>
                <div className="stat-item">
                  <Calendar size={14} />
                  <span>{new Date(post.posted_date).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="post-footer">
                <div className="post-earnings">
                  <DollarSign size={14} />
                  <span>₹{post.payout}</span>
                </div>
                <a href={post.url} target="_blank" rel="noopener noreferrer" className="watch-btn">
                  <ExternalLink size={14} />
                  Watch
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const renderCollaborations = () => (
    <div className="collaborations-section">
      <h3>Vendor Collaborations</h3>
      <div className="collaborations-list">
        {collaborations.map(collab => (
          <div key={collab.id} className="collaboration-card">
            <div className="collaboration-header">
              <div className="vendor-info">
                <h4>{collab.vendor_name}</h4>
                <p>{collab.vendor_location}</p>
              </div>
              <div className="collaboration-status">
                <CheckCircle size={16} />
                <span>{collab.status}</span>
              </div>
            </div>
            <div className="collaboration-stats">
              <div className="stat-item">
                <Video size={16} />
                <span>{collab.posts_count} posts</span>
              </div>
              <div className="stat-item">
                <DollarSign size={16} />
                <span>₹{collab.total_earnings}</span>
              </div>
              <div className="stat-item">
                <Calendar size={16} />
                <span>{new Date(collab.collaboration_date).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="vlogger-profile-page">
      <Header />
      
      <div className="profile-hero">
        <div className="hero-background">
          <img src={vlogger.cover_image} alt={vlogger.name} />
          <div className="hero-overlay"></div>
        </div>
        
        <div className="container">
          <div className="hero-content">
            <div className="vlogger-header">
              <div className="vlogger-avatar">
                <img src={vlogger.avatar} alt={vlogger.name} />
                {vlogger.verification_status === 'verified' && (
                  <div className="verified-badge">
                    <CheckCircle size={20} />
                  </div>
                )}
              </div>
              <div className="vlogger-info">
                <h1>{vlogger.name}</h1>
                <p className="username">{vlogger.username}</p>
                <div className="vlogger-meta">
                  <div className="meta-item">
                    <Users size={16} />
                    <span>{vlogger.followers.toLocaleString()} followers</span>
                  </div>
                  <div className="meta-item">
                    <MapPin size={16} />
                    <span>{vlogger.location}</span>
                  </div>
                  <div className="meta-item">
                    <Calendar size={16} />
                    <span>Joined {new Date(vlogger.join_date).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-content">
        <div className="container">
          <div className="profile-tabs">
            <button 
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
              onClick={() => setActiveTab('posts')}
            >
              Content ({posts.length})
            </button>
            <button 
              className={`tab-btn ${activeTab === 'collaborations' ? 'active' : ''}`}
              onClick={() => setActiveTab('collaborations')}
            >
              Collaborations ({collaborations.length})
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'posts' && renderPosts()}
            {activeTab === 'collaborations' && renderCollaborations()}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default VloggerProfile
