import React from 'react'
import { Star, MapPin, Crown, Fire, ArrowLeft, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import './PromotionPage.css'

const PromotionPage = () => {
  const featuredVendors = [
    {
      id: 1,
      name: "Sharma Ji Ka Dosa Corner",
      location: "Connaught Place",
      cuisine: "South Indian",
      rating: 4.8,
      reviews: 1250,
      image: "/api/placeholder/300/200",
      specialOffer: "Buy 2 Get 1 Free Dosa",
      badge: "Premium",
      priceRange: "₹50-150"
    },
    {
      id: 2,
      name: "Raju's Chinese Express",
      location: "Karol Bagh",
      cuisine: "Chinese",
      rating: 4.7,
      reviews: 980,
      image: "/api/placeholder/300/200",
      specialOffer: "20% Off on Combo Meals",
      badge: "Featured",
      priceRange: "₹80-200"
    },
    {
      id: 3,
      name: "Priya's Rajasthani Thali",
      location: "Lajpat Nagar",
      cuisine: "Rajasthani",
      rating: 4.9,
      reviews: 1580,
      image: "/api/placeholder/300/200",
      specialOffer: "Unlimited Thali @ ₹199",
      badge: "Top Rated",
      priceRange: "₹150-300"
    },
    {
      id: 4,
      name: "Mumbai Street Chaat",
      location: "Chandni Chowk",
      cuisine: "Street Food",
      rating: 4.6,
      reviews: 750,
      image: "/api/placeholder/300/200",
      specialOffer: "Free Lassi with Every Order",
      badge: "Trending",
      priceRange: "₹30-100"
    }
  ]

  const promotionPackages = [
    {
      name: "Basic Boost",
      price: "₹2,999",
      duration: "1 Month",
      features: [
        "Featured in search results",
        "Homepage banner (2 days)",
        "Social media mentions",
        "Basic analytics"
      ],
      popular: false
    },
    {
      name: "Premium Push",
      price: "₹7,999",
      duration: "3 Months",
      features: [
        "Top search placement",
        "Homepage banner (1 week)",
        "Vlogger collaboration priority",
        "Advanced analytics",
        "Customer review highlights"
      ],
      popular: true
    },
    {
      name: "Ultimate Exposure",
      price: "₹19,999",
      duration: "6 Months",
      features: [
        "Premium placement everywhere",
        "Dedicated promotion page",
        "Guaranteed vlogger partnerships",
        "Complete analytics suite",
        "Personal account manager"
      ],
      popular: false
    }
  ]

  return (
    <div className="promotion-page">
      <Header />
      
      {/* Hero Section */}
      <section className="promotion-hero">
        <div className="container">
          <div className="hero-content">
            <Link to="/" className="back-link">
              <ArrowLeft size={20} />
              Back to Home
            </Link>
            <h1 className="hero-title">
              <Crown size={40} />
              Premium Promotional Wall
            </h1>
            <p className="hero-subtitle">
              Boost your business with our premium promotion packages
            </p>
            <div className="hero-stats">
              <div className="stat">
                <span className="stat-number">500+</span>
                <span className="stat-label">Featured Vendors</span>
              </div>
              <div className="stat">
                <span className="stat-number">10M+</span>
                <span className="stat-label">Monthly Views</span>
              </div>
              <div className="stat">
                <span className="stat-number">85%</span>
                <span className="stat-label">Success Rate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Vendors */}
      <section className="featured-vendors-section">
        <div className="container">
          <h2 className="section-title">Featured Premium Vendors</h2>
          <div className="vendors-grid">
            {featuredVendors.map((vendor) => (
              <div key={vendor.id} className="vendor-card promoted">
                <div className="vendor-image">
                  <img src={vendor.image} alt={vendor.name} />
                  <div className={`promotion-badge ${vendor.badge.toLowerCase()}`}>
                    <Crown size={16} />
                    {vendor.badge}
                  </div>
                </div>
                <div className="vendor-info">
                  <h4>{vendor.name}</h4>
                  <div className="vendor-meta">
                    <div className="location">
                      <MapPin size={14} />
                      <span>{vendor.location}</span>
                    </div>
                    <div className="rating">
                      <Star size={14} fill="currentColor" />
                      <span>{vendor.rating} ({vendor.reviews})</span>
                    </div>
                  </div>
                  <div className="cuisine-price">
                    <span className="cuisine">{vendor.cuisine}</span>
                    <span className="price-range">{vendor.priceRange}</span>
                  </div>
                  <div className="special-offer">
                    <Fire size={16} />
                    <span>{vendor.specialOffer}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <div className="container">
          <h2 className="section-title">Why Choose Premium Promotion?</h2>
          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-icon">
                <TrendingUp size={40} />
              </div>
              <h4>Increased Visibility</h4>
              <p>Get seen by thousands of food lovers daily</p>
              <span className="benefit-stat">500% more views</span>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <Crown size={40} />
              </div>
              <h4>Premium Placement</h4>
              <p>Top position in search results and homepage</p>
              <span className="benefit-stat">3x more clicks</span>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <Fire size={40} />
              </div>
              <h4>Viral Marketing</h4>
              <p>Vlogger collaborations for maximum reach</p>
              <span className="benefit-stat">10x engagement</span>
            </div>
          </div>
        </div>
      </section>

      {/* Promotion Packages */}
      <section className="packages-section">
        <div className="container">
          <h2 className="section-title">Choose Your Promotion Package</h2>
          <div className="packages-grid">
            {promotionPackages.map((pkg, index) => (
              <div key={index} className={`package-card ${pkg.popular ? 'popular' : ''}`}>
                {pkg.popular && <div className="popular-badge">Most Popular</div>}
                <div className="package-header">
                  <h4>{pkg.name}</h4>
                  <div className="package-price">
                    <span className="price">{pkg.price}</span>
                    <span className="duration">/{pkg.duration}</span>
                  </div>
                </div>
                <div className="package-features">
                  {pkg.features.map((feature, idx) => (
                    <div key={idx} className="feature">
                      <div className="feature-check">✓</div>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
                <Link to="/register" className="package-btn">
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Boost Your Business?</h2>
            <p>Join hundreds of successful vendors and see immediate results</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn-primary">
                <Crown size={20} />
                Start Promotion
              </Link>
              <Link to="/contact" className="btn-secondary">
                Contact Sales Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default PromotionPage
