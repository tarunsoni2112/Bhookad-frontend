import React, { useState, useEffect } from 'react'
import { Check, Crown, Zap, Star } from 'lucide-react'
import BiteLayout from '../components/social/BiteLayout'
import { useRazorpay } from '../hooks/useRazorpay'
import { useAuth } from '../contexts/AuthContext'
import './SubscriptionPlans.css'

const SubscriptionPlans = () => {
  const [plans, setPlans] = useState([])
  const [currentSubscription, setCurrentSubscription] = useState(null)
  const [selectedRole, setSelectedRole] = useState('vendor')
  const [loading, setLoading] = useState(true)
  
  const { 
    createSubscription, 
    getCurrentSubscription, 
    getSubscriptionPlans,
    loading: paymentLoading,
    error: paymentError
  } = useRazorpay()
  
  const { user, userProfile } = useAuth()

  const roles = [
    { id: 'vendor', label: 'Food Vendor', icon: '🏪', color: '#FF6B35' },
    { id: 'vlogger', label: 'Food Vlogger', icon: '🎥', color: '#f7931e' },
    { id: 'homechef', label: 'Home Chef', icon: '🏠', color: '#10B981' },
    { id: 'user', label: 'Food Explorer', icon: '👤', color: '#6b7280' }
  ]

  const fetchData = async () => {
    try {
      setLoading(true)
      const [plansData, subscriptionData] = await Promise.all([
        getSubscriptionPlans(selectedRole),
        getCurrentSubscription()
      ])
      
      setPlans(plansData)
      setCurrentSubscription(subscriptionData)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubscribe = async (plan) => {
    try {
      const result = await createSubscription(plan.id)
      if (result?.success) {
        alert(result.message)
        fetchData() // Refresh data
      }
    } catch (error) {
      console.error('Subscription error:', error)
    }
  }

  const formatPrice = (price) => {
    if (price === 0) return 'Free'
    return `₹${price.toLocaleString()}`
  }

  const getPlanIcon = (planName) => {
    if (planName.includes('Premium') || planName.includes('Elite')) return <Crown size={24} />
    if (planName.includes('Pro')) return <Zap size={24} />
    return <Star size={24} />
  }

  const isCurrentPlan = (planId) => {
    return currentSubscription?.plan_id === planId
  }

  useEffect(() => {
    fetchData()
  }, [selectedRole])

  useEffect(() => {
    // Set default role based on user profile
    if (userProfile?.role) {
      setSelectedRole(userProfile.role)
    }
  }, [userProfile])

  return (
    <BiteLayout>
      <div className="subscription-plans">
        <div className="plans-header">
          <h1>Choose Your Plan</h1>
          <p>Unlock premium features and grow your food business</p>
        </div>

        {/* Role Selector */}
        <div className="role-selector">
          {roles.map(role => (
            <button
              key={role.id}
              className={`role-btn ${selectedRole === role.id ? 'active' : ''}`}
              onClick={() => setSelectedRole(role.id)}
              style={{ 
                '--role-color': role.color,
                borderColor: selectedRole === role.id ? role.color : '#e5e7eb'
              }}
            >
              <span className="role-icon">{role.icon}</span>
              <span className="role-label">{role.label}</span>
            </button>
          ))}
        </div>

        {/* Current Subscription */}
        {currentSubscription && (
          <div className="current-subscription">
            <div className="current-plan-info">
              <h3>Current Plan: {currentSubscription.subscription_plans?.name}</h3>
              <p>
                Active until {new Date(currentSubscription.current_period_end).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}

        {/* Plans Grid */}
        {loading ? (
          <div className="plans-loading">
            <div className="loading-spinner"></div>
            <p>Loading plans...</p>
          </div>
        ) : (
          <div className="plans-grid">
            {plans.map(plan => (
              <div 
                key={plan.id} 
                className={`plan-card ${plan.price > 0 ? 'premium' : 'free'} ${isCurrentPlan(plan.id) ? 'current' : ''}`}
              >
                <div className="plan-header">
                  <div className="plan-icon">
                    {getPlanIcon(plan.name)}
                  </div>
                  <h3 className="plan-name">{plan.name}</h3>
                  <div className="plan-price">
                    <span className="price">{formatPrice(plan.price)}</span>
                    {plan.price > 0 && <span className="period">/month</span>}
                  </div>
                </div>

                <div className="plan-features">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="feature-item">
                      <Check size={16} />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="plan-action">
                  {isCurrentPlan(plan.id) ? (
                    <button className="plan-btn current-btn" disabled>
                      Current Plan
                    </button>
                  ) : (
                    <button
                      className={`plan-btn ${plan.price > 0 ? 'premium-btn' : 'free-btn'}`}
                      onClick={() => handleSubscribe(plan)}
                      disabled={paymentLoading}
                    >
                      {paymentLoading ? 'Processing...' : 
                       plan.price > 0 ? 'Subscribe Now' : 'Get Started'}
                    </button>
                  )}
                </div>

                {plan.price > 0 && (
                  <div className="plan-badge">
                    {plan.name.includes('Premium') || plan.name.includes('Elite') ? 'MOST POPULAR' : 'RECOMMENDED'}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Payment Error */}
        {paymentError && (
          <div className="payment-error">
            <p>⚠️ {paymentError}</p>
          </div>
        )}

        {/* Features Comparison */}
        <div className="features-info">
          <h2>Why Upgrade?</h2>
          <div className="benefits-grid">
            <div className="benefit-item">
              <div className="benefit-icon">🚀</div>
              <h4>Boost Your Reach</h4>
              <p>Get priority listing and reach more customers</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">📊</div>
              <h4>Advanced Analytics</h4>
              <p>Track performance and optimize your strategy</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">🤝</div>
              <h4>Collaboration Tools</h4>
              <p>Connect with vloggers and grow together</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">💰</div>
              <h4>Monetization</h4>
              <p>Earn more with premium features and tools</p>
            </div>
          </div>
        </div>

        {/* Payment Security */}
        <div className="payment-security">
          <p>🔒 Secure payments powered by Razorpay</p>
          <p>💳 All major cards accepted • UPI • Net Banking</p>
          <p>🔄 Cancel anytime • No hidden charges</p>
        </div>
      </div>
    </BiteLayout>
  )
}

export default SubscriptionPlans
