import React, { useState, useEffect } from 'react'
import { Star, MapPin, Clock, Crown, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { vendorService } from '../services/api'
import ScrollReveal from './ui/ScrollReveal'
import './TrendingVendors.css'

const TrendingVendors = () => {
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch vendors from backend
  useEffect(() => {
    const fetchVendors = async () => {
      try {
        setLoading(true)
        const response = await vendorService.getAll({ limit: 6 })
        
        if (response.success) {
          setVendors(response.vendors)
        } else {
          setError('Failed to load vendors')
        }
      } catch (err) {
        console.error('Error fetching vendors:', err)
        setError('Failed to connect to server')
        // Fallback to static data
        setVendors([
          {
            id: 1,
            name: "Sharma Ji Ka Dhaba",
            cuisine_type: "North Indian",
            rating: 4.8,
            address: "Connaught Place",
            specialties: ["Butter Chicken", "Naan"],
            is_featured: true,
            price_range: "₹150-400",
            total_reviews: 1247,
            image: "/api/placeholder/300/200"
          },
          {
            id: 2,
            name: "Mumbai Chaat Corner",
            cuisine_type: "Street Food",
            rating: 4.6,
            address: "Khan Market",
            specialties: ["Pani Puri", "Bhel Puri"],
            is_featured: false,
            price_range: "₹50-150",
            total_reviews: 892,
            image: "/api/placeholder/300/200"
          },
          {
            id: 3,
            name: "Delhi Paratha Wala",
            cuisine_type: "North Indian",
            rating: 4.7,
            address: "Chandni Chowk",
            specialties: ["Aloo Paratha", "Lassi"],
            is_featured: true,
            price_range: "₹80-200",
            total_reviews: 654,
            image: "/api/placeholder/300/200"
          },
          {
            id: 4,
            name: "Kolkata Rolls Express",
            cuisine_type: "Bengali",
            rating: 4.5,
            address: "CP Metro Station",
            specialties: ["Chicken Roll", "Mutton Roll"],
            is_featured: false,
            price_range: "₹60-180",
            total_reviews: 423,
            image: "/api/placeholder/300/200"
          },
          {
            id: 5,
            name: "South Indian Delights",
            cuisine_type: "South Indian",
            rating: 4.9,
            address: "Lajpat Nagar",
            specialties: ["Masala Dosa", "Filter Coffee"],
            is_featured: true,
            price_range: "₹70-250",
            total_reviews: 1156,
            image: "/api/placeholder/300/200"
          },
          {
            id: 6,
            name: "Chinese Dragon",
            cuisine_type: "Chinese",
            rating: 4.4,
            address: "Karol Bagh",
            specialties: ["Hakka Noodles", "Manchurian"],
            is_featured: false,
            price_range: "₹100-300",
            total_reviews: 567,
            image: "/api/placeholder/300/200"
          },
          {
            id: 4,
            name: "South Indian Express",
            cuisine_type: "South Indian",
            rating: 4.5,
            address: "CP Metro Station",
            specialties: ["Dosa", "Idli", "Sambhar"]
          },
          {
            id: 5,
            name: "Rajasthani Thali House",
            cuisine_type: "Rajasthani",
            rating: 4.9,
            address: "Karol Bagh",
            specialties: ["Dal Baati", "Gatte Ki Sabzi"]
          },
          {
            id: 6,
            name: "Bengali Sweet Corner",
            cuisine_type: "Bengali",
            rating: 4.4,
            address: "CR Park",
            specialties: ["Rasgulla", "Sandesh"]
          }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchVendors()
  }, [])

  if (loading) {
    return (
      <section className="trending-vendors section" id="vendors">
        <div className="container">
          <h2 className="section-title">Trending Street Food Vendors</h2>
          <div className="loading loading-dots">Loading vendors</div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="trending-vendors section" id="vendors">
        <div className="container">
          <h2 className="section-title">Trending Street Food Vendors</h2>
          <div className="error">Error: {error}</div>
        </div>
      </section>
    )
  }

  return (
    <section className="trending-vendors section" id="vendors">
      <div className="container">
        <ScrollReveal animation="fadeInUp" delay={0.2}>
          <div className="section-header fade-in">
            <h2 className="section-title big-title-trending">
              <TrendingUp size={32} />
              Trending Street Food Vendors
            </h2>
            <p className="section-subtitle fade-in-delay-1">
              Discover Delhi's most popular food spots, verified by our community of food lovers
            </p>
          </div>
        </ScrollReveal>
        <div className="vendors-grid">
          {vendors.map((vendor, index) => (
            <ScrollReveal
              key={vendor.id || index}
              animation="fadeInUp"
              delay={0.4 + (index * 0.1)}
            >
              <div className="vendor-card stagger-item hover-lift card-animate">
              {vendor.is_featured && (
                <div className="featured-badge">
                  <Crown size={16} />
                  Featured
                </div>
              )}

              <div className="vendor-image">
                <img src={vendor.image || "/api/placeholder/300/200"} alt={vendor.name} />
                <div className="image-overlay">
                  <span className="cuisine-tag">{vendor.cuisine_type}</span>
                </div>
              </div>

              <div className="vendor-info">
                <h3 className="vendor-name">{vendor.name}</h3>
                <p className="vendor-speciality">
                  {vendor.specialties ? vendor.specialties.join(' • ') : 'Delicious food'}
                </p>

                <div className="vendor-meta">
                  <div className="rating">
                    <Star className="star-filled" size={16} />
                    <span>{vendor.rating}</span>
                    <span className="review-count">({vendor.total_reviews || 0})</span>
                  </div>

                  <div className="price-range">
                    {vendor.price_range || "₹100-300"}
                  </div>
                </div>

                <div className="location">
                  <MapPin size={16} />
                  <span>{vendor.address || vendor.city}</span>
                </div>

                <Link to={`/vendor/${vendor.id}`} className="btn-primary vendor-btn">
                  View Details
                </Link>
              </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default TrendingVendors
