import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'

// DEBUGGING: Adding components back one by one
// Landing Page Components
import Header from './components/Header'
import Hero from './components/Hero'
import HowItWorks from './components/HowItWorks'
import TrendingVendors from './components/TrendingVendors'
import SuccessStories from './components/SuccessStories'
import About from './components/About'
import Contact from './components/Contact'
import Footer from './components/Footer'

// Enhanced Sections
import VendorsSection from './components/VendorsSection'
import VloggersSection from './components/VloggersSection'

// Authentication Components
import Login from './components/auth/Login'
import Register from './components/auth/Register'
import AuthCallback from './components/auth/AuthCallback'
import RoleSelection from './components/auth/RoleSelection'
import ProtectedRoute from './components/auth/ProtectedRoute'

// Dashboard Components
import VendorDashboard from './components/dashboards/VendorDashboard'
import VloggerDashboard from './components/dashboards/VloggerDashboard'
import AdminDashboard from './components/dashboards/AdminDashboard'

// Other Components - COMMENTED OUT PAYMENT GATEWAY CHANGES
// import PaymentTest from './components/payment/PaymentTest'
// import RazorpayTest from './components/payment/RazorpayTest'
// import PaymentDashboard from './components/payment/PaymentDashboard'
// import MatchingDashboard from './components/matching/MatchingDashboard'
// import SearchDashboard from './components/search/SearchDashboard'
// import ReviewDashboard from './components/reviews/ReviewDashboard'
// import ContentDashboard from './components/content/ContentDashboard'
import VendorProfile from './components/profiles/VendorProfile'
import VloggerProfile from './components/profiles/VloggerProfile'

import './App.css'
import './styles/mobile.css'
import './styles/animations.css'

// Quick CTA Component
const QuickCTA = () => (
  <section style={{
    background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
    padding: '80px 0',
    textAlign: 'center',
    color: 'white'
  }}>
    <div className="container">
      <h2 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '20px' }}>
        Ready to Join the Food Revolution?
      </h2>
      <p style={{ fontSize: '1.2rem', marginBottom: '40px', opacity: '0.9' }}>
        Whether you're a vendor looking to grow or a vlogger ready to earn - we've got you covered!
      </p>
      <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <a href="/test-vendor" style={{
          background: 'white',
          color: '#ff6b35',
          padding: '15px 30px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: '600',
          transition: 'all 0.3s ease'
        }}>
          Start as Vendor
        </a>
        <a href="/test-vlogger" style={{
          background: 'rgba(255,255,255,0.2)',
          color: 'white',
          padding: '15px 30px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: '600',
          border: '2px solid white',
          transition: 'all 0.3s ease'
        }}>
          Join as Vlogger
        </a>
      </div>
    </div>
  </section>
)

// RESTORED: Full original homepage
const LandingPage = () => (
  <div className="App">
    <Header />
    <Hero />
    <HowItWorks />
    <TrendingVendors />
    <VendorsSection />
    <VloggersSection />
    <SuccessStories />
    <QuickCTA />
    <About />
    <Contact />
    <Footer />
  </div>
)

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Testing Routes - Direct access without auth */}
          <Route path="/test-vlogger" element={<VloggerDashboard />} />
          <Route path="/test-vendor" element={<VendorDashboard />} />
          <Route path="/test-admin" element={<AdminDashboard />} />
          {/* COMMENTED OUT PAYMENT GATEWAY ROUTES */}
          {/* <Route path="/test-payment" element={<PaymentTest />} />
          <Route path="/test-razorpay" element={<RazorpayTest />} />
          <Route path="/payment-dashboard" element={<PaymentDashboard />} />
          <Route path="/ai-matching" element={<MatchingDashboard />} />
          <Route path="/search" element={<SearchDashboard />} />
          <Route path="/reviews" element={<ReviewDashboard />} />
          <Route path="/my-reviews" element={<ReviewDashboard showUserReviews={true} />} />
          <Route path="/content" element={<ContentDashboard />} /> */}

          {/* Profile Routes */}
          <Route path="/vendor/:id" element={<VendorProfile />} />
          <Route path="/vlogger/:id" element={<VloggerProfile />} />
          <Route path="/test-vendor-profile" element={<VendorProfile />} />
          <Route path="/test-vlogger-profile" element={<VloggerProfile />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Protected Routes */}
          <Route
            path="/select-role"
            element={
              <ProtectedRoute>
                <RoleSelection />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vendor/dashboard"
            element={
              <ProtectedRoute>
                <VendorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vlogger/dashboard"
            element={
              <ProtectedRoute>
                <VloggerDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
