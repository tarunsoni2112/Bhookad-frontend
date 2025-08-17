import React from 'react'

function App() {
  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h1>🍽️ Bhookad Platform</h1>
      <p>Platform is working! Let me add components step by step...</p>
      <div style={{ marginTop: '20px' }}>
        <button style={{
          background: '#ff6b35',
          color: 'white',
          padding: '10px 20px',
          border: 'none',
          borderRadius: '5px',
          margin: '5px'
        }}>
          Test Button
        </button>
      </div>
    </div>
  )
}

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

// Landing Page Component (clean version without API test)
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
          {/* <Route path="/promotion" element={<PromotionWallSimple />} /> */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Testing Routes - Direct access without auth */}
          <Route path="/test-vlogger" element={<VloggerDashboard />} />
          <Route path="/test-vendor" element={<VendorDashboard />} />
          <Route path="/test-admin" element={<AdminDashboard />} />
          <Route path="/test-payment" element={<PaymentTest />} />
          <Route path="/test-razorpay" element={<RazorpayTest />} />
          <Route path="/payment-dashboard" element={<PaymentDashboard />} />
          <Route path="/ai-matching" element={<MatchingDashboard />} />
          <Route path="/search" element={<SearchDashboard />} />
          <Route path="/reviews" element={<ReviewDashboard />} />
          <Route path="/my-reviews" element={<ReviewDashboard showUserReviews={true} />} />
          <Route path="/content" element={<ContentDashboard />} />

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
        <ToastContainer />
      </Router>
    </AuthProvider>
  )
}

export default App
