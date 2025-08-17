import React, { useState, useEffect } from 'react'
import { Star, MapPin, Crown, Fire, TrendingUp, Users, Eye, ArrowRight, CheckCircle, Zap, Target, Award } from 'lucide-react'
import { Link } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import './PromotionWall.css'

const PromotionWall = () => {
  const [activePackage, setActivePackage] = useState(1)
  const [animatedStats, setAnimatedStats] = useState({
    vendors: 0,
    views: 0,
    success: 0
  })

  // Animated counter effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedStats({
        vendors: 500,
        views: 10000000,
        success: 95
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const featuredVendors = [
    {
      id: 1,
      name: "Sharma Ji Ka Dosa Corner",
      location: "Connaught Place",
      cuisine: "South Indian",
      rating: 4.8,
      reviews: 1250,
      image: "/api/placeholder/400/250",
      specialOffer: "Buy 2 Get 1 Free Dosa",
      badge: "Premium",
      priceRange: "₹50-150",
      growth: "+300%",
      featured: true
    },
    {
      id: 2,
      name: "Raju's Chinese Express",
      location: "Karol Bagh",
      cuisine: "Chinese",
      rating: 4.7,
      reviews: 980,
      image: "/api/placeholder/400/250",
      specialOffer: "20% Off on Combo Meals",
      badge: "Featured",
      priceRange: "₹80-200",
      growth: "+250%",
      featured: true
    },
    {
      id: 3,
      name: "Priya's Rajasthani Thali",
      location: "Lajpat Nagar",
      cuisine: "Rajasthani",
      rating: 4.9,
      reviews: 1580,
      image: "/api/placeholder/400/250",
      specialOffer: "Unlimited Thali @ ₹199",
      badge: "Top Rated",
      priceRange: "₹150-300",
      growth: "+400%",
      featured: true
    },
    {
      id: 4,
      name: "Mumbai Street Chaat",
      location: "Chandni Chowk",
      cuisine: "Street Food",
      rating: 4.6,
      reviews: 750,
      image: "/api/placeholder/400/250",
      specialOffer: "Free Lassi with Every Order",
      badge: "Trending",
      priceRange: "₹30-100",
      growth: "+180%",
      featured: true
    }
  ]

  const promotionPackages = [
    {
      id: 0,
      name: "Basic Boost",
      price: "₹2,999",
      originalPrice: "₹4,999",
      duration: "1 Month",
      popular: false,
      color: "blue",
      features: [
        "Featured in search results",
        "Homepage banner (2 days)",
        "Social media mentions",
        "Basic analytics dashboard",
        "Email support"
      ],
      benefits: "Perfect for new vendors",
      cta: "Start Basic"
    },
    {
      id: 1,
      name: "Premium Push",
      price: "₹7,999",
      originalPrice: "₹12,999",
      duration: "3 Months",
      popular: true,
      color: "orange",
      features: [
        "Top search placement",
        "Homepage banner (1 week)",
        "Vlogger collaboration priority",
        "Advanced analytics suite",
        "Customer review highlights",
        "Dedicated account manager",
        "24/7 priority support"
      ],
      benefits: "Most popular choice",
      cta: "Go Premium"
    },
    {
      id: 2,
      name: "Ultimate Exposure",
      price: "₹19,999",
      originalPrice: "₹29,999",
      duration: "6 Months",
      popular: false,
      color: "purple",
      features: [
        "Premium placement everywhere",
        "Dedicated promotion page",
        "Guaranteed vlogger partnerships",
        "Complete analytics suite",
        "Personal account manager",
        "Custom marketing campaigns",
        "White-glove onboarding",
        "Performance guarantees"
      ],
      benefits: "Maximum visibility & growth",
      cta: "Go Ultimate"
    }
  ]

  const benefits = [
    {
      icon: <TrendingUp size={48} />,
      title: "500% More Visibility",
      description: "Get seen by thousands of food lovers daily with premium placement",
      stat: "Average 500% increase in views",
      color: "blue"
    },
    {
      icon: <Users size={48} />,
      title: "3x More Customers",
      description: "Premium vendors see 3x more customer visits and orders",
      stat: "Average 300% customer growth",
      color: "green"
    },
    {
      icon: <Crown size={48} />,
      title: "Premium Branding",
      description: "Stand out with exclusive badges and top search placement",
      stat: "Premium brand recognition",
      color: "purple"
    },
    {
      icon: <Fire size={48} />,
      title: "Viral Marketing",
      description: "Get featured by top vloggers for maximum social reach",
      stat: "10x social media engagement",
      color: "orange"
    }
  ]

  const successStories = [
    {
      name: "Ravi Kumar",
      business: "Delhi Paratha King",
      image: "/api/placeholder/80/80",
      growth: "400%",
      quote: "Bhookad Premium ne mera business completely transform kar diya! Ab daily 300+ customers aate hain.",
      timeframe: "3 months"
    },
    {
      name: "Priya Sharma",
      business: "South Indian Express",
      image: "/api/placeholder/80/80",
      growth: "350%",
      quote: "Vlogger collaborations ke through meri dosa famous ho gayi. Amazing results!",
      timeframe: "2 months"
    }
  ]

  return (
    <div className="promotion-wall">
      <Header />
      
      {/* Hero Section with Animated Background */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="floating-elements">
            <div className="float-element crown"><Crown size={24} /></div>
            <div className="float-element star"><Star size={20} /></div>
            <div className="float-element fire"><Fire size={22} /></div>
          </div>
        </div>
        
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">
              <Crown size={20} />
              <span>Premium Promotional Wall</span>
            </div>
            
            <h1 className="hero-title">
              Boost Your Business to 
              <span className="gradient-text"> New Heights</span>
            </h1>
            
            <p className="hero-subtitle">
              Join 500+ successful vendors who've transformed their business with our premium promotion packages. 
              Get featured, get noticed, get customers.
            </p>
            
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">{animatedStats.vendors}+</div>
                <div className="stat-label">Premium Vendors</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{(animatedStats.views / 1000000).toFixed(1)}M+</div>
                <div className="stat-label">Monthly Views</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{animatedStats.success}%</div>
                <div className="stat-label">Success Rate</div>
              </div>
            </div>
            
            <div className="hero-cta">
              <Link to="/register" className="btn-primary-large">
                <Crown size={24} />
                Start Your Success Story
                <ArrowRight size={20} />
              </Link>
              <button className="btn-secondary-outline">
                <Eye size={20} />
                See Success Stories
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Vendors Showcase */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              <Award size={32} />
              Featured Premium Vendors
            </h2>
            <p className="section-subtitle">
              Success stories from vendors who invested in premium promotion
            </p>
          </div>
          
          <div className="featured-grid">
            {featuredVendors.map((vendor, index) => (
              <div key={vendor.id} className={`featured-card ${index === 0 ? 'featured-main' : ''}`}>
                <div className="card-image">
                  <img src={vendor.image} alt={vendor.name} />
                  <div className={`premium-badge ${vendor.badge.toLowerCase().replace(' ', '-')}`}>
                    <Crown size={16} />
                    {vendor.badge}
                  </div>
                  <div className="growth-indicator">
                    <TrendingUp size={16} />
                    {vendor.growth}
                  </div>
                </div>
                
                <div className="card-content">
                  <h4 className="vendor-name">{vendor.name}</h4>
                  <div className="vendor-meta">
                    <div className="location">
                      <MapPin size={14} />
                      {vendor.location}
                    </div>
                    <div className="rating">
                      <Star size={14} fill="currentColor" />
                      {vendor.rating} ({vendor.reviews})
                    </div>
                  </div>
                  
                  <div className="vendor-details">
                    <span className="cuisine">{vendor.cuisine}</span>
                    <span className="price-range">{vendor.priceRange}</span>
                  </div>
                  
                  <div className="special-offer">
                    <Fire size={16} />
                    {vendor.specialOffer}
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
          <div className="section-header">
            <h2 className="section-title">
              <Target size={32} />
              Why Choose Premium Promotion?
            </h2>
          </div>

          <div className="benefits-grid">
            {benefits.map((benefit, index) => (
              <div key={index} className={`benefit-card ${benefit.color}`}>
                <div className="benefit-icon">
                  {benefit.icon}
                </div>
                <h4 className="benefit-title">{benefit.title}</h4>
                <p className="benefit-description">{benefit.description}</p>
                <div className="benefit-stat">{benefit.stat}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="pricing-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              <Zap size={32} />
              Choose Your Growth Package
            </h2>
            <p className="section-subtitle">
              Select the perfect package to accelerate your business growth
            </p>
          </div>

          <div className="pricing-grid">
            {promotionPackages.map((pkg) => (
              <div
                key={pkg.id}
                className={`pricing-card ${pkg.popular ? 'popular' : ''} ${pkg.color}`}
                onMouseEnter={() => setActivePackage(pkg.id)}
              >
                {pkg.popular && (
                  <div className="popular-badge">
                    <Crown size={16} />
                    Most Popular
                  </div>
                )}

                <div className="pricing-header">
                  <h4 className="package-name">{pkg.name}</h4>
                  <div className="package-pricing">
                    <span className="current-price">{pkg.price}</span>
                    <span className="original-price">{pkg.originalPrice}</span>
                    <span className="duration">/{pkg.duration}</span>
                  </div>
                  <p className="package-benefits">{pkg.benefits}</p>
                </div>

                <div className="pricing-features">
                  {pkg.features.map((feature, idx) => (
                    <div key={idx} className="feature-item">
                      <CheckCircle size={18} />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <Link to="/register" className={`pricing-cta ${pkg.popular ? 'cta-popular' : ''}`}>
                  <Crown size={20} />
                  {pkg.cta}
                  <ArrowRight size={18} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="success-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              <Award size={32} />
              Success Stories
            </h2>
            <p className="section-subtitle">
              Real results from real vendors who chose premium promotion
            </p>
          </div>

          <div className="success-grid">
            {successStories.map((story, index) => (
              <div key={index} className="success-card">
                <div className="success-header">
                  <img src={story.image} alt={story.name} className="success-avatar" />
                  <div className="success-info">
                    <h4>{story.name}</h4>
                    <p>{story.business}</p>
                    <div className="success-growth">
                      <TrendingUp size={16} />
                      {story.growth} growth in {story.timeframe}
                    </div>
                  </div>
                </div>
                <blockquote className="success-quote">
                  "{story.quote}"
                </blockquote>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="final-cta-section">
        <div className="container">
          <div className="final-cta-content">
            <h2>Ready to Transform Your Business?</h2>
            <p>Join 500+ successful vendors and start your growth journey today</p>
            <div className="final-cta-buttons">
              <Link to="/register" className="btn-primary-large">
                <Crown size={24} />
                Start Your Success Story
                <ArrowRight size={20} />
              </Link>
              <Link to="/contact" className="btn-secondary-outline">
                Talk to Our Team
              </Link>
            </div>

            <div className="trust-indicators">
              <div className="trust-item">
                <CheckCircle size={20} />
                <span>No Setup Fees</span>
              </div>
              <div className="trust-item">
                <CheckCircle size={20} />
                <span>24/7 Support</span>
              </div>
              <div className="trust-item">
                <CheckCircle size={20} />
                <span>Money Back Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default PromotionWall
