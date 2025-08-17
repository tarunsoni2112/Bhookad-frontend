import React, { useState } from 'react'
import RazorpayGateway from './RazorpayGateway'
import { ArrowLeft, CreditCard, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import './Payment.css'

const RazorpayTest = () => {
  const [showPayment, setShowPayment] = useState(false)
  const [paymentResult, setPaymentResult] = useState(null)

  const testScenarios = [
    {
      id: 'test1',
      amount: 1,
      purpose: 'Test Payment ₹1',
      vendorName: 'Test Vendor',
      packageType: 'Test Package',
      description: 'Minimal test payment to verify Razorpay integration'
    },
    {
      id: 'promotion_basic',
      amount: 2999,
      purpose: 'Basic Boost Package',
      vendorName: 'Sharma Ji Ka Dhaba',
      packageType: 'Basic Promotion',
      description: 'Real promotion package purchase'
    },
    {
      id: 'promotion_premium',
      amount: 7999,
      purpose: 'Premium Push Package',
      vendorName: 'Mumbai Chaat Corner',
      packageType: 'Premium Promotion',
      description: 'Premium promotion with vlogger priority'
    },
    {
      id: 'promotion_ultimate',
      amount: 19999,
      purpose: 'Ultimate Exposure Package',
      vendorName: 'Delhi Food Junction',
      packageType: 'Ultimate Promotion',
      description: 'Complete promotion package with dedicated support'
    }
  ]

  const [selectedScenario, setSelectedScenario] = useState(null)

  const handlePaymentSuccess = (result) => {
    console.log('Razorpay Payment Success:', result)
    setPaymentResult({ type: 'success', data: result })
    setShowPayment(false)
    
    // Auto reset after 5 seconds
    setTimeout(() => {
      setPaymentResult(null)
      setSelectedScenario(null)
    }, 5000)
  }

  const handlePaymentFailure = (error) => {
    console.log('Razorpay Payment Failed:', error)
    setPaymentResult({ type: 'failure', data: error })
    setShowPayment(false)
    
    // Auto reset after 3 seconds
    setTimeout(() => {
      setPaymentResult(null)
    }, 3000)
  }

  const startPayment = (scenario) => {
    setSelectedScenario(scenario)
    setShowPayment(true)
    setPaymentResult(null)
  }

  if (showPayment && selectedScenario) {
    return (
      <RazorpayGateway
        amount={selectedScenario.amount}
        purpose={selectedScenario.purpose}
        vendorName={selectedScenario.vendorName}
        packageType={selectedScenario.packageType}
        onSuccess={handlePaymentSuccess}
        onFailure={handlePaymentFailure}
        onCancel={() => setShowPayment(false)}
      />
    )
  }

  return (
    <div className="payment-test-container">
      <div className="test-header">
        <h1>🔥 Razorpay Integration Test</h1>
        <p>Test the real Razorpay payment gateway integration</p>
      </div>

      {/* Important Notice */}
      <div className="razorpay-notice">
        <div className="notice-card">
          <AlertTriangle size={24} />
          <div className="notice-content">
            <h3>⚠️ Test Mode Active</h3>
            <p>This is using Razorpay Test Keys. No real money will be charged.</p>
            <div className="notice-details">
              <p><strong>Test Cards:</strong> Use 4111 1111 1111 1111 for success</p>
              <p><strong>Test UPI:</strong> Use success@razorpay for success</p>
              <p><strong>Any CVV/Expiry:</strong> Use any future date and 3-digit CVV</p>
            </div>
          </div>
        </div>
      </div>

      {paymentResult && (
        <div className={`payment-result ${paymentResult.type}`}>
          {paymentResult.type === 'success' ? (
            <div className="result-success">
              <CheckCircle size={48} />
              <h2>Razorpay Payment Successful! 🎉</h2>
              <div className="result-details">
                <p><strong>Payment ID:</strong> {paymentResult.data.paymentId}</p>
                <p><strong>Order ID:</strong> {paymentResult.data.orderId}</p>
                <p><strong>Amount:</strong> ₹{paymentResult.data.amount}</p>
                <p><strong>Gateway:</strong> {paymentResult.data.gateway}</p>
                <p><strong>Status:</strong> {paymentResult.data.status}</p>
              </div>
            </div>
          ) : (
            <div className="result-failure">
              <XCircle size={48} />
              <h2>Payment Failed 😞</h2>
              <p>{paymentResult.data.error}</p>
            </div>
          )}
        </div>
      )}

      <div className="test-scenarios">
        <h2>Choose Test Scenario</h2>
        <div className="scenarios-grid">
          {testScenarios.map((scenario) => (
            <div key={scenario.id} className="scenario-card">
              <div className="scenario-header">
                <h3>{scenario.purpose}</h3>
                <div className="scenario-amount">₹{scenario.amount}</div>
              </div>
              <div className="scenario-details">
                <p><strong>Vendor:</strong> {scenario.vendorName}</p>
                <p><strong>Package:</strong> {scenario.packageType}</p>
                <p className="scenario-description">{scenario.description}</p>
              </div>
              <button 
                className="razorpay-test-btn"
                onClick={() => startPayment(scenario)}
              >
                <CreditCard size={20} />
                Pay with Razorpay
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="razorpay-features">
        <h3>🚀 Razorpay Features</h3>
        <div className="features-grid">
          <div className="feature-card">
            <h4>💳 Multiple Payment Methods</h4>
            <p>Credit/Debit Cards, UPI, Net Banking, Wallets, EMI</p>
          </div>
          <div className="feature-card">
            <h4>🔒 Bank-level Security</h4>
            <p>PCI DSS compliant with 256-bit SSL encryption</p>
          </div>
          <div className="feature-card">
            <h4>⚡ Instant Settlements</h4>
            <p>Get money in your account within 24 hours</p>
          </div>
          <div className="feature-card">
            <h4>📊 Real-time Analytics</h4>
            <p>Track payments, refunds, and settlements in real-time</p>
          </div>
        </div>
      </div>

      <div className="integration-info">
        <h3>🔧 Integration Details</h3>
        <div className="info-grid">
          <div className="info-item">
            <h4>Test Mode</h4>
            <p>Currently using Razorpay test environment</p>
          </div>
          <div className="info-item">
            <h4>Live Mode</h4>
            <p>Switch to live keys for real payments</p>
          </div>
          <div className="info-item">
            <h4>Webhook Support</h4>
            <p>Real-time payment status updates</p>
          </div>
          <div className="info-item">
            <h4>Auto Refunds</h4>
            <p>Programmatic refund processing</p>
          </div>
        </div>
      </div>

      <div className="setup-instructions">
        <h3>📋 Setup Instructions</h3>
        <div className="instructions-card">
          <h4>To Go Live:</h4>
          <ol>
            <li>Create Razorpay account at <a href="https://razorpay.com" target="_blank" rel="noopener noreferrer">razorpay.com</a></li>
            <li>Complete KYC verification</li>
            <li>Get your live API keys</li>
            <li>Replace test keys with live keys</li>
            <li>Add your bank account for settlements</li>
            <li>Configure webhooks for real-time updates</li>
          </ol>
        </div>
      </div>
    </div>
  )
}

export default RazorpayTest
