import React from 'react'
import { Star, Users, MapPin, Camera, TrendingUp } from 'lucide-react'
import './TopSection.css'

const TopSection = () => {
  console.log('TopSection component loaded!') // Debug log

  const topVendors = [
    {
      name: "Sharma Ji Ka Dhaba",
      specialty: "North Indian Cuisine",
      location: "Connaught Place",
      rating: 4.8,
      orders: "2.5K",
      revenue: "₹1.2L",
      image: "/api/placeholder/50/50",
      verified: true
    },
    {
      name: "Mumbai Street Food",
      specialty: "Street Food",
      location: "Karol Bagh",
      rating: 4.9,
      orders: "3.2K",
      revenue: "₹1.8L",
      image: "/api/placeholder/50/50",
      verified: true
    },
    {
      name: "Delhi Chaat Corner",
      specialty: "Chaat & Snacks",
      location: "Chandni Chowk",
      rating: 4.7,
      orders: "1.8K",
      revenue: "₹95K",
      image: "/api/placeholder/50/50",
      verified: false
    }
  ]

  const topVloggers = [
    {
      name: "Manu Food Explorer",
      specialty: "Street Food Reviews",
      platform: "YouTube + Instagram",
      followers: "85K",
      earnings: "₹45K/month",
      rating: 4.9,
      image: "/api/placeholder/50/50",
      verified: true
    },
    {
      name: "Priya Foodie",
      specialty: "Local Delicacies",
      platform: "Instagram",
      followers: "62K",
      earnings: "₹32K/month",
      rating: 4.8,
      image: "/api/placeholder/50/50",
      verified: true
    },
    {
      name: "Delhi Food Hunter",
      specialty: "Hidden Gems",
      platform: "YouTube",
      followers: "120K",
      earnings: "₹65K/month",
      rating: 4.9,
      image: "/api/placeholder/50/50",
      verified: true
    }
  ]

  return (
    <section className="top-section">
      <div className="top-section-container">
        {/* Section Header */}
        <div className="top-section-header">
          <h2 className="top-section-title">Top Performers</h2>
          <p className="top-section-subtitle">
            Meet our most successful vendors and vloggers who are earning great income through Bhookad platform
          </p>
        </div>

        {/* Equal Parts Grid */}
        <div className="top-grid">
          {/* Top Vendors Side */}
          <div className="top-vendors-side">
            <div className="side-header">
              <h3 className="side-title vendors-title">Top Vendors</h3>
              <p className="side-subtitle">Highest earning food vendors on our platform</p>
            </div>
            
            <div className="top-cards-grid">
              {topVendors.map((vendor, index) => (
                <div key={index} className="top-vendor-card">
                  <div className="card-header">
                    <img src={vendor.image} alt={vendor.name} className="card-avatar" />
                    <div className="card-info">
                      <div className="card-name">
                        {vendor.name}
                        {vendor.verified && <div className="verified-badge">✓</div>}
                      </div>
                      <div className="card-specialty">{vendor.specialty}</div>
                    </div>
                    <div className="earnings-badge">{vendor.revenue}/month</div>
                  </div>
                  
                  <div className="card-stats">
                    <div className="stat-item">
                      <span className="stat-number">{vendor.rating}</span>
                      <span className="stat-label">Rating</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number">{vendor.orders}</span>
                      <span className="stat-label">Orders</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number">
                        <MapPin size={12} style={{display: 'inline', marginRight: '4px'}} />
                        {vendor.location}
                      </span>
                      <span className="stat-label">Location</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="view-all-btn">View All Vendors</button>
          </div>

          {/* Top Vloggers Side */}
          <div className="top-vloggers-side">
            <div className="side-header">
              <h3 className="side-title vloggers-title">Top Vloggers</h3>
              <p className="side-subtitle">Most successful food content creators earning with us</p>
            </div>
            
            <div className="top-cards-grid">
              {topVloggers.map((vlogger, index) => (
                <div key={index} className="top-vlogger-card">
                  <div className="card-header">
                    <img src={vlogger.image} alt={vlogger.name} className="card-avatar" />
                    <div className="card-info">
                      <div className="card-name">
                        {vlogger.name}
                        {vlogger.verified && <div className="verified-badge">✓</div>}
                      </div>
                      <div className="card-specialty">{vlogger.specialty}</div>
                    </div>
                    <div className="earnings-badge">{vlogger.earnings}</div>
                  </div>
                  
                  <div className="card-stats">
                    <div className="stat-item">
                      <span className="stat-number">{vlogger.rating}</span>
                      <span className="stat-label">Rating</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number">{vlogger.followers}</span>
                      <span className="stat-label">Followers</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number">
                        <Camera size={12} style={{display: 'inline', marginRight: '4px'}} />
                        {vlogger.platform.split(' ')[0]}
                      </span>
                      <span className="stat-label">Platform</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="view-all-btn vloggers-view-all">View All Vloggers</button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default TopSection
