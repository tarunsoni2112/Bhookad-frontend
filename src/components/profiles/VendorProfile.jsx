import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { 
  MapPin, 
  Phone, 
  Clock, 
  Star, 
  Users, 
  Camera,
  Crown,
  TrendingUp,
  Heart,
  Share2,
  ExternalLink,
  Award,
  ChefHat,
  DollarSign
} from 'lucide-react'
import Header from '../Header'
import Footer from '../Footer'
import './VendorProfile.css'

const VendorProfile = () => {
  const { id } = useParams()
  const [vendor, setVendor] = useState(null)
  const [reviews, setReviews] = useState([])
  const [vloggerPosts, setVloggerPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchVendorData()
  }, [id])

  const fetchVendorData = async () => {
    try {
      // Dummy data for testing
      const dummyVendor = {
        id: id,
        name: "Sharma Ji Ka Dhaba",
        description: "Authentic North Indian cuisine served with love since 1985. Famous for our butter chicken and fresh naan bread.",
        cuisine_type: "North Indian",
        location: "Connaught Place, New Delhi",
        address: "Shop 15, Inner Circle, Connaught Place, New Delhi - 110001",
        phone: "+91 98765 43210",
        rating: 4.8,
        total_reviews: 1247,
        price_range: "₹150-400",
        opening_hours: "11:00 AM - 11:00 PM",
        image: "/api/placeholder/400/300",
        gallery: [
          "/api/placeholder/300/200",
          "/api/placeholder/300/200",
          "/api/placeholder/300/200",
          "/api/placeholder/300/200"
        ],
        specialties: ["Butter Chicken", "Dal Makhani", "Garlic Naan", "Paneer Tikka"],
        is_featured: true,
        promotion_tier: "premium",
        total_visits: 15420,
        monthly_growth: 23,
        vlogger_collaborations: 12,
        menu_items: [
          { name: "Butter Chicken", price: "₹280", description: "Creamy tomato-based chicken curry", popular: true },
          { name: "Dal Makhani", price: "₹180", description: "Rich black lentils cooked overnight", popular: true },
          { name: "Garlic Naan", price: "₹60", description: "Fresh bread with garlic and herbs" },
          { name: "Paneer Tikka", price: "₹220", description: "Grilled cottage cheese with spices" },
          { name: "Biryani", price: "₹320", description: "Aromatic basmati rice with chicken" },
          { name: "Lassi", price: "₹80", description: "Traditional yogurt drink" }
        ]
      }

      const dummyReviews = [
        {
          id: 1,
          user_name: "Rahul Sharma",
          rating: 5,
          comment: "Amazing food! The butter chicken is absolutely delicious. Must visit!",
          date: "2024-01-15",
          helpful: 24
        },
        {
          id: 2,
          user_name: "Priya Singh",
          rating: 4,
          comment: "Great ambiance and tasty food. Service could be faster but overall good experience.",
          date: "2024-01-10",
          helpful: 18
        },
        {
          id: 3,
          user_name: "Amit Kumar",
          rating: 5,
          comment: "Best dal makhani in Delhi! Been coming here for years.",
          date: "2024-01-08",
          helpful: 31
        }
      ]

      const dummyVloggerPosts = [
        {
          id: 1,
          vlogger_name: "FoodieExplorer",
          vlogger_followers: "85K",
          post_title: "Hidden Gem in CP - Sharma Ji Ka Dhaba Review",
          post_url: "https://youtube.com/watch?v=test123",
          platform: "youtube",
          views: "12.5K",
          posted_date: "2024-01-12",
          thumbnail: "/api/placeholder/200/120"
        },
        {
          id: 2,
          vlogger_name: "DelhiFoodie",
          vlogger_followers: "45K",
          post_title: "Best Butter Chicken in Delhi? 🔥",
          post_url: "https://instagram.com/p/test456",
          platform: "instagram",
          views: "8.2K",
          posted_date: "2024-01-05",
          thumbnail: "/api/placeholder/200/120"
        }
      ]

      setVendor(dummyVendor)
      setReviews(dummyReviews)
      setVloggerPosts(dummyVloggerPosts)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching vendor data:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading vendor profile...</p>
        </div>
      </div>
    )
  }

  if (!vendor) {
    return (
      <div className="error-container">
        <h2>Vendor not found</h2>
        <p>The vendor profile you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary">Go Home</Link>
      </div>
    )
  }

  const renderOverview = () => (
    <div className="profile-overview">
      <div className="vendor-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>{vendor.total_visits.toLocaleString()}</h3>
            <p>Total Visits</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <Star size={24} />
          </div>
          <div className="stat-info">
            <h3>{vendor.rating}</h3>
            <p>Average Rating</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <Camera size={24} />
          </div>
          <div className="stat-info">
            <h3>{vendor.vlogger_collaborations}</h3>
            <p>Vlogger Reviews</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <h3>+{vendor.monthly_growth}%</h3>
            <p>Monthly Growth</p>
          </div>
        </div>
      </div>

      <div className="vendor-details">
        <div className="details-section">
          <h3>About</h3>
          <p>{vendor.description}</p>
        </div>

        <div className="details-section">
          <h3>Specialties</h3>
          <div className="specialties-list">
            {vendor.specialties.map((specialty, index) => (
              <span key={index} className="specialty-tag">
                <ChefHat size={16} />
                {specialty}
              </span>
            ))}
          </div>
        </div>

        <div className="details-section">
          <h3>Gallery</h3>
          <div className="vendor-gallery">
            {vendor.gallery.map((image, index) => (
              <div key={index} className="gallery-item">
                <img src={image} alt={`${vendor.name} ${index + 1}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  const renderMenu = () => (
    <div className="menu-section">
      <h3>Our Menu</h3>
      <div className="menu-grid">
        {vendor.menu_items.map((item, index) => (
          <div key={index} className={`menu-item ${item.popular ? 'popular' : ''}`}>
            {item.popular && (
              <div className="popular-badge">
                <Award size={16} />
                Popular
              </div>
            )}
            <div className="menu-item-header">
              <h4>{item.name}</h4>
              <span className="price">{item.price}</span>
            </div>
            <p className="menu-description">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  )

  const renderReviews = () => (
    <div className="reviews-section">
      <div className="reviews-header">
        <h3>Customer Reviews</h3>
        <div className="rating-summary">
          <div className="overall-rating">
            <span className="rating-number">{vendor.rating}</span>
            <div className="rating-stars">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} fill={i < Math.floor(vendor.rating) ? "currentColor" : "none"} />
              ))}
            </div>
            <span className="review-count">({vendor.total_reviews} reviews)</span>
          </div>
        </div>
      </div>

      <div className="reviews-list">
        {reviews.map(review => (
          <div key={review.id} className="review-card">
            <div className="review-header">
              <div className="reviewer-info">
                <div className="reviewer-avatar">
                  {review.user_name.charAt(0)}
                </div>
                <div>
                  <h4>{review.user_name}</h4>
                  <div className="review-rating">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} />
                    ))}
                  </div>
                </div>
              </div>
              <span className="review-date">{new Date(review.date).toLocaleDateString()}</span>
            </div>
            <p className="review-comment">{review.comment}</p>
            <div className="review-actions">
              <button className="helpful-btn">
                <Heart size={14} />
                Helpful ({review.helpful})
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const renderVloggerPosts = () => (
    <div className="vlogger-posts-section">
      <h3>Featured by Vloggers</h3>
      <div className="vlogger-posts-grid">
        {vloggerPosts.map(post => (
          <div key={post.id} className="vlogger-post-card">
            <div className="post-thumbnail">
              <img src={post.thumbnail} alt={post.post_title} />
              <div className="platform-badge">{post.platform}</div>
            </div>
            <div className="post-content">
              <h4>{post.post_title}</h4>
              <div className="vlogger-info">
                <span className="vlogger-name">{post.vlogger_name}</span>
                <span className="followers">{post.vlogger_followers} followers</span>
              </div>
              <div className="post-stats">
                <span>{post.views} views</span>
                <span>{new Date(post.posted_date).toLocaleDateString()}</span>
              </div>
              <a href={post.post_url} target="_blank" rel="noopener noreferrer" className="watch-btn">
                <ExternalLink size={16} />
                Watch Now
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="vendor-profile-page">
      <Header />
      
      <div className="profile-hero">
        <div className="hero-background">
          <img src={vendor.image} alt={vendor.name} />
          <div className="hero-overlay"></div>
        </div>
        
        <div className="container">
          <div className="hero-content">
            <div className="vendor-header">
              {vendor.is_featured && (
                <div className="featured-badge">
                  <Crown size={20} />
                  Featured Vendor
                </div>
              )}
              <h1>{vendor.name}</h1>
              <div className="vendor-meta">
                <span className="cuisine-type">{vendor.cuisine_type}</span>
                <span className="price-range">{vendor.price_range}</span>
                <div className="rating">
                  <Star size={16} fill="currentColor" />
                  <span>{vendor.rating} ({vendor.total_reviews} reviews)</span>
                </div>
              </div>
            </div>

            <div className="vendor-contact">
              <div className="contact-item">
                <MapPin size={18} />
                <span>{vendor.location}</span>
              </div>
              <div className="contact-item">
                <Phone size={18} />
                <span>{vendor.phone}</span>
              </div>
              <div className="contact-item">
                <Clock size={18} />
                <span>{vendor.opening_hours}</span>
              </div>
            </div>

            <div className="hero-actions">
              <button className="btn-primary">
                <Phone size={16} />
                Call Now
              </button>
              <button className="btn-secondary">
                <MapPin size={16} />
                Get Directions
              </button>
              <button className="btn-secondary">
                <Share2 size={16} />
                Share
              </button>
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
              className={`tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              Menu
            </button>
            <button 
              className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              Reviews ({vendor.total_reviews})
            </button>
            <button 
              className={`tab-btn ${activeTab === 'vloggers' ? 'active' : ''}`}
              onClick={() => setActiveTab('vloggers')}
            >
              Vlogger Features ({vloggerPosts.length})
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'menu' && renderMenu()}
            {activeTab === 'reviews' && renderReviews()}
            {activeTab === 'vloggers' && renderVloggerPosts()}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default VendorProfile
