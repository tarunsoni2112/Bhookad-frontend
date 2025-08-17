import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, MapPin, Star, TrendingUp, Users, Utensils } from 'lucide-react'
import './HeroEnhanced.css'

const HeroEnhanced = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [currentLocation, setCurrentLocation] = useState('Delhi')
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)
  }, [])

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  }

  const floatingVariants = {
    animate: {
      y: [-10, 10, -10],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    console.log('Searching for:', searchQuery, 'in', currentLocation)
  }

  return (
    <section className="hero-enhanced">
      {/* Animated Background */}
      <div className="hero-bg">
        <div className="hero-gradient"></div>
        <div className="floating-elements">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className={`floating-icon floating-icon-${i + 1}`}
              variants={floatingVariants}
              animate="animate"
              style={{ animationDelay: `${i * 0.5}s` }}
            >
              {i % 3 === 0 && <Utensils size={24} />}
              {i % 3 === 1 && <Star size={20} />}
              {i % 3 === 2 && <Users size={22} />}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="hero-container">
        <motion.div
          className="hero-content"
          variants={containerVariants}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
        >
          {/* Main Heading */}
          <motion.div className="hero-badge" variants={itemVariants}>
            <TrendingUp size={16} />
            <span>India's #1 Food Discovery Platform</span>
          </motion.div>

          <motion.h1 className="hero-title" variants={itemVariants}>
            Discover Amazing
            <span className="hero-highlight"> Street Food</span>
            <br />
            Near You
          </motion.h1>

          <motion.p className="hero-subtitle" variants={itemVariants}>
            Connect with local food vendors and authentic vlogger reviews.
            Find trending plates, hidden gems, and earn while you explore!
          </motion.p>

          {/* Enhanced Search Bar */}
          <motion.form 
            className="hero-search"
            variants={itemVariants}
            onSubmit={handleSearch}
          >
            <div className="search-container">
              <div className="search-input-group">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search for food, vendors, or dishes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
              
              <div className="location-group">
                <MapPin className="location-icon" size={18} />
                <select 
                  value={currentLocation}
                  onChange={(e) => setCurrentLocation(e.target.value)}
                  className="location-select"
                >
                  <option value="Delhi">Delhi</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Kolkata">Kolkata</option>
                  <option value="Chennai">Chennai</option>
                </select>
              </div>

              <motion.button
                type="submit"
                className="search-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Explore Now
              </motion.button>
            </div>
          </motion.form>

          {/* Stats */}
          <motion.div className="hero-stats" variants={itemVariants}>
            <div className="stat-item">
              <div className="stat-number">10K+</div>
              <div className="stat-label">Vendors</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <div className="stat-number">50K+</div>
              <div className="stat-label">Reviews</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <div className="stat-number">5K+</div>
              <div className="stat-label">Vloggers</div>
            </div>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div className="hero-cta" variants={itemVariants}>
            <motion.button
              className="cta-primary"
              whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(255, 107, 53, 0.3)" }}
              whileTap={{ scale: 0.95 }}
            >
              Join as Vlogger
            </motion.button>
            <motion.button
              className="cta-secondary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Register Vendor
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Hero Image/Illustration */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <div className="hero-image-container">
            <motion.div
              className="hero-card hero-card-1"
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="card-content">
                <div className="vendor-avatar">🍜</div>
                <div className="vendor-info">
                  <h4>Sharma Ji Ka Dhaba</h4>
                  <div className="rating">
                    <Star size={14} fill="#FFD700" color="#FFD700" />
                    <span>4.8</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="hero-card hero-card-2"
              animate={{ y: [5, -5, 5] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="card-content">
                <div className="vendor-avatar">🌮</div>
                <div className="vendor-info">
                  <h4>Street Tacos</h4>
                  <div className="rating">
                    <Star size={14} fill="#FFD700" color="#FFD700" />
                    <span>4.9</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="hero-card hero-card-3"
              animate={{ y: [-3, 7, -3] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="card-content">
                <div className="vendor-avatar">🍕</div>
                <div className="vendor-info">
                  <h4>Pizza Corner</h4>
                  <div className="rating">
                    <Star size={14} fill="#FFD700" color="#FFD700" />
                    <span>4.7</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default HeroEnhanced
