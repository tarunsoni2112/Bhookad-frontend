import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import {
  Store,
  Users,
  Star,
  TrendingUp,
  MapPin,
  Phone,
  Clock,
  Camera,
  Edit,
  Settings,
  LogOut,
  Crown,
  CreditCard,
  CheckCircle,
  Zap,
  BarChart3,
  X
} from 'lucide-react'
import VendorAnalytics from '../analytics/VendorAnalytics'
import PaymentModal from '../payment/PaymentModal'
import RazorpayGateway from '../payment/RazorpayGateway'
import MatchingDashboard from '../matching/MatchingDashboard'
import ReviewDashboard from '../reviews/ReviewDashboard'
import './Dashboard.css'

const VendorDashboard = () => {
  const { user, userProfile, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('promotion') // Start with promotion for testing
  const [stats, setStats] = useState({
    totalViews: 1250,
    totalReviews: 48,
    averageRating: 4.6,
    monthlyGrowth: 12,
    monthlyRevenue: 45000,
    vloggerVisits: 12,
    customerRetention: 78,
    promotionSpend: 5000
  })

  // Promotion state
  const [selectedPackage, setSelectedPackage] = useState(null)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [currentPromotion, setCurrentPromotion] = useState(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [useRazorpay, setUseRazorpay] = useState(true) // Toggle between Razorpay and simulation

  const handleSignOut = async () => {
    await signOut()
  }

  // Promotion packages
  const promotionPackages = [
    {
      id: 'basic',
      name: 'Basic Boost',
      price: 2999,
      duration: '1 Month',
      features: [
        'Featured in search results',
        'Homepage banner (2 days)',
        'Social media mentions',
        'Basic analytics'
      ],
      color: 'blue',
      popular: false
    },
    {
      id: 'premium',
      name: 'Premium Push',
      price: 7999,
      duration: '3 Months',
      features: [
        'Top search placement',
        'Homepage banner (1 week)',
        'Vlogger collaboration priority',
        'Advanced analytics',
        'Customer review highlights'
      ],
      color: 'orange',
      popular: true
    },
    {
      id: 'ultimate',
      name: 'Ultimate Exposure',
      price: 19999,
      duration: '6 Months',
      features: [
        'Premium placement everywhere',
        'Dedicated promotion page',
        'Guaranteed vlogger partnerships',
        'Complete analytics suite',
        'Personal account manager'
      ],
      color: 'purple',
      popular: false
    }
  ]

  // Payment handler
  const handlePromotionPurchase = (packageData) => {
    setSelectedPackage(packageData)
    setShowPaymentModal(true)
  }

  // Payment success handler
  const handlePaymentSuccess = (paymentResult) => {
    console.log('Payment successful:', paymentResult)

    // Create promotion record
    const newPromotion = {
      id: `promo_${Date.now()}`,
      package: selectedPackage,
      startDate: new Date(),
      endDate: new Date(Date.now() + (30 * 24 * 60 * 60 * 1000)), // 30 days from now
      status: 'active',
      paymentId: paymentResult.paymentId,
      amount: paymentResult.amount
    }

    setCurrentPromotion(newPromotion)
    setShowPaymentModal(false)

    // Update stats
    setStats(prev => ({
      ...prev,
      promotionSpend: prev.promotionSpend + selectedPackage.price
    }))

    alert(`🎉 Promotion activated successfully! Your ${selectedPackage.name} package is now live.`)
  }

  // Payment failure handler
  const handlePaymentFailure = (error) => {
    console.error('Payment failed:', error)
    setShowPaymentModal(false)
    alert('Payment failed. Please try again.')
  }

  // Legacy payment handler for fallback
  const handleLegacyPayment = async (packageData) => {
    setIsProcessingPayment(true)
    setSelectedPackage(packageData)

    try {
      // Try backend API first, fallback to simulation
      try {
        const response = await fetch('/api/vendor-promotions/purchase', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user?.access_token || 'test-token'}`
          },
          body: JSON.stringify({
            package_id: packageData.id,
            package_name: packageData.name,
            package_price: packageData.price,
            package_duration: packageData.duration,
            payment_method: 'test'
          })
        })

        const result = await response.json()

        if (result.success) {
          const newPromotion = {
            id: result.promotion.id,
            package: packageData,
            startDate: new Date(result.promotion.start_date),
            endDate: new Date(result.promotion.end_date),
            status: result.promotion.status,
            paymentId: result.payment_id
          }

          setCurrentPromotion(newPromotion)
          alert(`🎉 Payment successful! Your ${packageData.name} promotion is now active!`)
        } else {
          throw new Error(result.message)
        }
      } catch (apiError) {
        // Fallback to simulation for testing
        console.log('API failed, using simulation:', apiError.message)

        const newPromotion = {
          id: Date.now().toString(),
          package: packageData,
          startDate: new Date(),
          endDate: new Date(Date.now() + (packageData.duration === '1 Month' ? 30 : packageData.duration === '3 Months' ? 90 : 180) * 24 * 60 * 60 * 1000),
          status: 'active',
          paymentId: 'pay_' + Math.random().toString(36).substr(2, 9)
        }

        setCurrentPromotion(newPromotion)
        alert(`🎉 Payment successful! Your ${packageData.name} promotion is now active! (Testing mode)`)
      }

      // Update stats
      setStats(prev => ({
        ...prev,
        promotionSpend: prev.promotionSpend + packageData.price
      }))

    } catch (error) {
      console.error('Payment error:', error)
      alert('Payment failed. Please try again.')
    } finally {
      setIsProcessingPayment(false)
      setSelectedPackage(null)
    }
  }

  const renderOverview = () => (
    <div className="dashboard-content">
      <div className="welcome-section">
        <h1>Welcome back, {userProfile?.full_name || 'Vendor'}! 🏪</h1>
        <p>Here's how your business is performing today</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalViews}</h3>
            <p>Profile Views</p>
            <span className="stat-change positive">+{stats.monthlyGrowth}% this month</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Star size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.averageRating}</h3>
            <p>Average Rating</p>
            <span className="stat-change positive">+0.2 from last month</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalReviews}</h3>
            <p>Total Reviews</p>
            <span className="stat-change positive">+8 this week</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Camera size={24} />
          </div>
          <div className="stat-info">
            <h3>12</h3>
            <p>Vlogger Visits</p>
            <span className="stat-change positive">+3 this month</span>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button className="action-btn primary">
            <Edit size={20} />
            Update Menu
          </button>
          <button className="action-btn secondary">
            <Camera size={20} />
            Add Photos
          </button>
          <button className="action-btn secondary">
            <Clock size={20} />
            Update Hours
          </button>
          <button className="action-btn secondary">
            <MapPin size={20} />
            Update Location
          </button>
        </div>
      </div>

      <div className="recent-activity">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          <div className="activity-item">
            <div className="activity-icon">⭐</div>
            <div className="activity-content">
              <p><strong>New 5-star review</strong> from Rahul Kumar</p>
              <span className="activity-time">2 hours ago</span>
            </div>
          </div>
          <div className="activity-item">
            <div className="activity-icon">📹</div>
            <div className="activity-content">
              <p><strong>Food vlogger visit</strong> - FoodieExplorer featured your stall</p>
              <span className="activity-time">1 day ago</span>
            </div>
          </div>
          <div className="activity-item">
            <div className="activity-icon">👥</div>
            <div className="activity-content">
              <p><strong>Profile viewed</strong> 25 times today</p>
              <span className="activity-time">Today</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderProfile = () => (
    <div className="dashboard-content">
      <div className="profile-section">
        <h1>Business Profile</h1>
        <div className="profile-form">
          <div className="form-row">
            <div className="form-group">
              <label>Business Name</label>
              <input 
                type="text" 
                value={userProfile?.business_name || ''} 
                placeholder="Enter your business name"
              />
            </div>
            <div className="form-group">
              <label>Cuisine Type</label>
              <input 
                type="text" 
                value={userProfile?.cuisine_type || ''} 
                placeholder="e.g., North Indian, Street Food"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Business Address</label>
            <textarea 
              value={userProfile?.business_address || ''} 
              placeholder="Enter your complete business address"
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number</label>
              <input 
                type="tel" 
                value={userProfile?.business_phone || ''} 
                placeholder="Enter business phone"
              />
            </div>
            <div className="form-group">
              <label>City</label>
              <input 
                type="text" 
                value={userProfile?.location_city || ''} 
                placeholder="Enter your city"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Specialties</label>
            <input 
              type="text" 
              placeholder="e.g., Butter Chicken, Naan, Lassi (comma separated)"
            />
          </div>

          <div className="form-group">
            <label>Business Description</label>
            <textarea 
              value={userProfile?.bio || ''} 
              placeholder="Tell customers about your business..."
              rows="4"
            />
          </div>

          <button className="btn-primary">Save Changes</button>
        </div>
      </div>
    </div>
  )

  const renderAnalytics = () => <VendorAnalytics />

  return (
    <div className="dashboard-container">
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="user-info">
            <div className="user-avatar">
              {userProfile?.full_name?.charAt(0) || 'V'}
            </div>
            <div className="user-details">
              <h3>{userProfile?.full_name || 'Vendor'}</h3>
              <p>{userProfile?.business_name || 'Your Business'}</p>
              <span className="user-role">Vendor</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Store size={20} />
            Overview
          </button>
          <button
            className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <Edit size={20} />
            Profile
          </button>
          <button
            className={`nav-item ${activeTab === 'matching' ? 'active' : ''}`}
            onClick={() => setActiveTab('matching')}
          >
            <Users size={20} />
            AI Matching
          </button>
          <button
            className={`nav-item ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            <Star size={20} />
            Reviews
          </button>
          <button
            className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart3 size={20} />
            Analytics
          </button>
          <button
            className={`nav-item ${activeTab === 'vloggers' ? 'active' : ''}`}
            onClick={() => setActiveTab('vloggers')}
          >
            <Camera size={20} />
            Vloggers
          </button>
          <button
            className={`nav-item ${activeTab === 'promotion' ? 'active' : ''}`}
            onClick={() => setActiveTab('promotion')}
          >
            <Star size={20} />
            Promotion
          </button>
          <button
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={20} />
            Settings
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item logout" onClick={handleSignOut}>
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </div>

      <div className="dashboard-main">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'profile' && renderProfile()}
        {activeTab === 'matching' && <MatchingDashboard />}
        {activeTab === 'reviews' && <ReviewDashboard vendorId={user?.id} />}
        {activeTab === 'analytics' && renderAnalytics()}
        {activeTab === 'vloggers' && (
          <div className="dashboard-content">
            <h1>Vlogger Collaborations</h1>
            <div className="vlogger-section">
              <div className="collaboration-requests">
                <h3>Pending Collaboration Requests</h3>
                <div className="request-list">
                  <div className="request-item">
                    <div className="vlogger-info">
                      <img src="/api/placeholder/50/50" alt="Vlogger" className="vlogger-avatar" />
                      <div>
                        <h4>FoodieExplorer</h4>
                        <p>85K followers • Food Reviews</p>
                        <span className="request-time">2 hours ago</span>
                      </div>
                    </div>
                    <div className="request-actions">
                      <button className="btn-accept">Accept</button>
                      <button className="btn-decline">Decline</button>
                    </div>
                  </div>
                  <div className="request-item">
                    <div className="vlogger-info">
                      <img src="/api/placeholder/50/50" alt="Vlogger" className="vlogger-avatar" />
                      <div>
                        <h4>StreetFoodLover</h4>
                        <p>42K followers • Street Food</p>
                        <span className="request-time">1 day ago</span>
                      </div>
                    </div>
                    <div className="request-actions">
                      <button className="btn-accept">Accept</button>
                      <button className="btn-decline">Decline</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="active-collaborations">
                <h3>Active Collaborations</h3>
                <div className="collaboration-list">
                  <div className="collaboration-item">
                    <div className="collab-info">
                      <h4>Delhi Food Diaries</h4>
                      <p>Video scheduled for tomorrow</p>
                      <span className="status active">In Progress</span>
                    </div>
                    <div className="collab-stats">
                      <span>Expected reach: 50K+</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'promotion' && (
          <div className="dashboard-content">
            <h1>Promotion Center 🚀</h1>

            {/* Current Active Promotion */}
            {currentPromotion && (
              <div className="current-promotion-section">
                <h2>Active Promotion</h2>
                <div className="active-promotion-card">
                  <div className="promotion-header">
                    <div className="promotion-badge">
                      <Crown size={20} />
                      {currentPromotion.package.name}
                    </div>
                    <div className="promotion-status active">
                      <CheckCircle size={16} />
                      Active
                    </div>
                  </div>
                  <div className="promotion-details">
                    <div className="promotion-info">
                      <h3>{currentPromotion.package.name}</h3>
                      <p>Started: {currentPromotion.startDate.toLocaleDateString()}</p>
                      <p>Expires: {currentPromotion.endDate.toLocaleDateString()}</p>
                    </div>
                    <div className="promotion-stats">
                      <div className="stat-item">
                        <span className="stat-number">15,240</span>
                        <span className="stat-label">Views</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-number">1,890</span>
                        <span className="stat-label">Clicks</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-number">12.4%</span>
                        <span className="stat-label">CTR</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Promotion Packages */}
            <div className="promotion-packages-section">
              <h2>Choose Your Promotion Package</h2>
              <p className="section-subtitle">Boost your visibility and attract more customers</p>

              <div className="packages-grid">
                {promotionPackages.map((pkg) => (
                  <div key={pkg.id} className={`package-card ${pkg.popular ? 'popular' : ''} ${pkg.color}`}>
                    {pkg.popular && (
                      <div className="popular-badge">
                        <Star size={16} />
                        Most Popular
                      </div>
                    )}

                    <div className="package-header">
                      <h3>{pkg.name}</h3>
                      <div className="package-price">
                        <span className="price">₹{pkg.price.toLocaleString()}</span>
                        <span className="duration">/{pkg.duration}</span>
                      </div>
                    </div>

                    <div className="package-features">
                      {pkg.features.map((feature, index) => (
                        <div key={index} className="feature-item">
                          <CheckCircle size={16} />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      className={`package-btn ${isProcessingPayment && selectedPackage?.id === pkg.id ? 'processing' : ''}`}
                      onClick={() => handlePromotionPurchase(pkg)}
                      disabled={isProcessingPayment || (currentPromotion && currentPromotion.status === 'active')}
                    >
                      {isProcessingPayment && selectedPackage?.id === pkg.id ? (
                        <>
                          <div className="spinner"></div>
                          Processing...
                        </>
                      ) : currentPromotion && currentPromotion.status === 'active' ? (
                        'Currently Active'
                      ) : (
                        <>
                          <CreditCard size={16} />
                          Purchase Now
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Benefits Section */}
            <div className="promotion-benefits">
              <h2>Why Promote Your Business?</h2>
              <div className="benefits-grid">
                <div className="benefit-item">
                  <div className="benefit-icon">
                    <TrendingUp size={32} />
                  </div>
                  <h4>500% More Views</h4>
                  <p>Get discovered by thousands of food lovers daily</p>
                </div>
                <div className="benefit-item">
                  <div className="benefit-icon">
                    <Crown size={32} />
                  </div>
                  <h4>Premium Placement</h4>
                  <p>Top position in search results and homepage</p>
                </div>
                <div className="benefit-item">
                  <div className="benefit-icon">
                    <Zap size={32} />
                  </div>
                  <h4>Instant Results</h4>
                  <p>See immediate increase in customer visits</p>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'settings' && (
          <div className="dashboard-content">
            <h1>Settings</h1>
            <div className="settings-section">
              <div className="setting-group">
                <h3>Notification Preferences</h3>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    Email notifications for new reviews
                  </label>
                </div>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    SMS alerts for vlogger requests
                  </label>
                </div>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" />
                    Weekly performance reports
                  </label>
                </div>
              </div>

              <div className="setting-group">
                <h3>Business Hours</h3>
                <div className="hours-grid">
                  <div className="day-hours">
                    <span>Monday</span>
                    <input type="time" defaultValue="09:00" />
                    <span>to</span>
                    <input type="time" defaultValue="22:00" />
                  </div>
                  <div className="day-hours">
                    <span>Tuesday</span>
                    <input type="time" defaultValue="09:00" />
                    <span>to</span>
                    <input type="time" defaultValue="22:00" />
                  </div>
                </div>
                <button className="btn-secondary">Save Hours</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="payment-modal-overlay">
          <div className="payment-modal">
            <button
              className="modal-close-btn"
              onClick={() => setShowPaymentModal(false)}
            >
              <X size={24} />
            </button>

            {useRazorpay ? (
              <RazorpayGateway
                amount={selectedPackage?.price || 1}
                purpose={`${selectedPackage?.name || 'Promotion'} Package`}
                vendorName={userProfile?.business_name || userProfile?.full_name || 'Your Business'}
                packageType={selectedPackage?.name || 'Promotion Package'}
                onSuccess={handlePaymentSuccess}
                onFailure={handlePaymentFailure}
                onCancel={() => setShowPaymentModal(false)}
              />
            ) : (
              <PaymentModal
                isOpen={true}
                onClose={() => setShowPaymentModal(false)}
                amount={selectedPackage?.price || 1}
                purpose={`${selectedPackage?.name || 'Promotion'} Package`}
                vendorName={userProfile?.business_name || userProfile?.full_name || 'Your Business'}
                packageType={selectedPackage?.name || 'Promotion Package'}
                onPaymentSuccess={handlePaymentSuccess}
                onPaymentFailure={handlePaymentFailure}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default VendorDashboard
