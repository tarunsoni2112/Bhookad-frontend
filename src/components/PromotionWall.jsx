import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import './PromotionWall.css'

const PromotionWall = () => {
  const [vendors, setVendors] = useState([])
  const [filteredVendors, setFilteredVendors] = useState([])
  const [currentFilter, setCurrentFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const vendorsPerPage = 6

  // Mock vendor data (production-ready structure)
  const mockVendors = [
    {
      id: 1,
      name: "Sharma Ji Ka Dosa Corner",
      cuisine: "south-indian",
      location: "Connaught Place, Delhi",
      rating: 4.8,
      reviews: 1250,
      image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&h=300&fit=crop",
      specialOffer: "Buy 2 Get 1 Free Dosa",
      priceRange: "₹50-150",
      isPremium: true,
      description: "Authentic South Indian flavors in the heart of Delhi",
      phone: "+91 98765 43210",
      openTime: "8:00 AM - 11:00 PM"
    },
    {
      id: 2,
      name: "Raju's Chinese Express",
      cuisine: "chinese",
      location: "Karol Bagh, Delhi",
      rating: 4.7,
      reviews: 980,
      image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400&h=300&fit=crop",
      specialOffer: "20% Off on Combo Meals",
      priceRange: "₹80-200",
      isPremium: true,
      description: "Delicious Chinese cuisine with Indian twist",
      phone: "+91 98765 43211",
      openTime: "12:00 PM - 12:00 AM"
    },
    {
      id: 3,
      name: "Punjabi Tadka Junction",
      cuisine: "north-indian",
      location: "Lajpat Nagar, Delhi",
      rating: 4.9,
      reviews: 1580,
      image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop",
      specialOffer: "Free Lassi with Every Meal",
      priceRange: "₹100-300",
      isPremium: true,
      description: "Authentic Punjabi flavors that remind you of home",
      phone: "+91 98765 43212",
      openTime: "11:00 AM - 11:30 PM"
    }
  ]

  useEffect(() => {
    // Simulate API call
    const loadVendors = async () => {
      setLoading(true)
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      setVendors(mockVendors)
      setFilteredVendors(mockVendors)
      setLoading(false)
    }
    
    loadVendors()
  }, [])

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase()
    setSearchQuery(query)
    filterVendors(query, currentFilter)
  }

  const handleFilter = (filter) => {
    setCurrentFilter(filter)
    filterVendors(searchQuery, filter)
  }

  const filterVendors = (search, filter) => {
    let filtered = vendors.filter(vendor => {
      const matchesFilter = filter === 'all' || vendor.cuisine === filter
      const matchesSearch = search === '' || 
        vendor.name.toLowerCase().includes(search) ||
        vendor.location.toLowerCase().includes(search) ||
        vendor.cuisine.toLowerCase().includes(search)
      
      return matchesFilter && matchesSearch
    })
    
    setFilteredVendors(filtered)
    setCurrentPage(1)
  }

  const formatCuisine = (cuisine) => {
    return cuisine.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  const handleVendorClick = (vendorId) => {
    // Will be connected to authentication system
    alert(`Vendor ${vendorId} clicked! Login system will be connected here.`)
  }

  if (loading) {
    return (
      <div className="promotion-wall-loading">
        <div className="loading-spinner"></div>
        <p>Loading premium vendors...</p>
      </div>
    )
  }

  return (
    <div className="promotion-wall">
      {/* Header */}
      <Header />

      {/* Hero Section */}
      <section className="promotion-hero">
        {/* Food Emoji Rain Animation */}
        <div className="food-rain">
          <div className="emoji">🍕</div>
          <div className="emoji">🍜</div>
          <div className="emoji">🌮</div>
          <div className="emoji">🍔</div>
          <div className="emoji">🥟</div>
          <div className="emoji">🍛</div>
          <div className="emoji">🥘</div>
          <div className="emoji">🍝</div>
          <div className="emoji">🍲</div>
          <div className="emoji">🥙</div>
          <div className="emoji">🌯</div>
          <div className="emoji">🍳</div>
          <div className="emoji">🥞</div>
          <div className="emoji">🧆</div>
          <div className="emoji">🍢</div>
          <div className="emoji">🍡</div>
          <div className="emoji">🥠</div>
          <div className="emoji">🍘</div>
          <div className="emoji">🍙</div>
          <div className="emoji">🍚</div>
        </div>

        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              <span className="gradient-text">Premium</span>{' '}
              <span className="black-text">Promotional Wall</span>
            </h1>
            <p className="hero-subtitle">
              Discover featured vendors who've invested in premium promotion to bring you the best food experiences! 🍽️
            </p>
          </div>
        </div>
      </section>

      {/* Search & Filter Section */}
      <section className="search-filter-section">
        <div className="container">
          <div className="search-filter-container">
            {/* Search Bar */}
            <div className="search-container">
              <i className="search-icon">🔍</i>
              <input
                type="text"
                placeholder="Search vendors, cuisine, location..."
                className="search-input"
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>
            
            {/* Filter Buttons */}
            <div className="filter-container">
              {[
                { key: 'all', label: '🍽️ All', icon: '🍽️' },
                { key: 'north-indian', label: '🌶️ North Indian', icon: '🌶️' },
                { key: 'south-indian', label: '🥥 South Indian', icon: '🥥' },
                { key: 'chinese', label: '🥢 Chinese', icon: '🥢' },
                { key: 'street-food', label: '🍔 Street Food', icon: '🍔' },
                { key: 'desserts', label: '🍰 Desserts', icon: '🍰' }
              ].map(filter => (
                <button
                  key={filter.key}
                  className={`filter-btn ${currentFilter === filter.key ? 'active' : ''}`}
                  onClick={() => handleFilter(filter.key)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Vendors Grid */}
      <section className="vendors-grid-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Premium Vendors</h2>
            <p className="section-subtitle">
              These vendors have invested in premium promotion to showcase their best offerings
            </p>
          </div>
          
          {filteredVendors.length === 0 ? (
            <div className="no-results">
              <div className="no-results-icon">🔍</div>
              <h3>No vendors found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="vendors-grid">
              {filteredVendors.slice(0, currentPage * vendorsPerPage).map(vendor => (
                <div key={vendor.id} className="vendor-card" onClick={() => handleVendorClick(vendor.id)}>
                  <div className="vendor-card-image">
                    <img src={vendor.image} alt={vendor.name} loading="lazy" />
                    {vendor.isPremium && (
                      <div className="premium-badge">
                        👑 Premium
                      </div>
                    )}
                    <div className="offer-badge">{vendor.specialOffer}</div>
                  </div>
                  <div className="vendor-card-content">
                    <h3 className="vendor-name">
                      {vendor.name} 🔥
                    </h3>
                    <div className="vendor-cuisine">{formatCuisine(vendor.cuisine)}</div>
                    <div className="vendor-location">
                      📍 {vendor.location}
                    </div>
                    <div className="vendor-rating">
                      <span className="rating-stars">
                        {'★'.repeat(Math.floor(vendor.rating))}{'☆'.repeat(5 - Math.floor(vendor.rating))}
                      </span>
                      <span className="rating-text">{vendor.rating} ({vendor.reviews} reviews)</span>
                    </div>
                    <div className="vendor-price-range">{vendor.priceRange}</div>
                    <div className="vendor-special-offer">
                      🎁 {vendor.specialOffer}
                    </div>
                  </div>
                  <div className="vendor-card-footer">
                    <button className="view-profile-btn">
                      👁️ View Profile
                    </button>
                    <div className="vendor-stats">
                      <div className="stat-item">
                        🕒 {vendor.openTime}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {filteredVendors.length > currentPage * vendorsPerPage && (
            <div className="load-more-container">
              <button 
                className="load-more-btn"
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                ➕ Load More Vendors
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  )
}

export default PromotionWall
