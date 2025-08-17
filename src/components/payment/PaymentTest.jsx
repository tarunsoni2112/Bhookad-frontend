import React, { useState } from 'react'
import PaymentGateway from './PaymentGateway'
import { ArrowLeft, CreditCard, CheckCircle, XCircle } from 'lucide-react'
import './Payment.css'

const PaymentTest = () => {
  const [showPayment, setShowPayment] = useState(false)
  const [paymentResult, setPaymentResult] = useState(null)

  const testScenarios = [
    {
      id: 'test1',
      amount: 1,
      purpose: 'Test Payment ₹1',
      vendorName: 'Test Vendor',
      packageType: 'Test Package',
      description: 'Minimal test payment to verify gateway'
    },
    {
      id: 'promotion',
      amount: 2999,
      purpose: 'Basic Boost Package',
      vendorName: 'Sharma Ji Ka Dhaba',
      packageType: 'Basic Promotion',
      description: 'Real promotion package purchase'
    },
    {
      id: 'premium',
      amount: 7999,
      purpose: 'Premium Push Package',
      vendorName: 'Mumbai Chaat Corner',
      packageType: 'Premium Promotion',
      description: 'Premium promotion with vlogger priority'
    }
  ]

  const [selectedScenario, setSelectedScenario] = useState(null)

  const handlePaymentSuccess = (result) => {
    console.log('Payment Success:', result)
    setPaymentResult({ type: 'success', data: result })
    setShowPayment(false)
    
    // Auto reset after 5 seconds
    setTimeout(() => {
      setPaymentResult(null)
      setSelectedScenario(null)
    }, 5000)
  }

  const handlePaymentFailure = (error) => {
    console.log('Payment Failed:', error)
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
      <PaymentGateway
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
        <h1>🔥 Payment Gateway Test</h1>
        <p>Test the complete payment flow with different scenarios</p>
      </div>

      {paymentResult && (
        <div className={`payment-result ${paymentResult.type}`}>
          {paymentResult.type === 'success' ? (
            <div className="result-success">
              <CheckCircle size={48} />
              <h2>Payment Successful! 🎉</h2>
              <div className="result-details">
                <p><strong>Payment ID:</strong> {paymentResult.data.paymentId}</p>
                <p><strong>Amount:</strong> ₹{paymentResult.data.amount}</p>
                <p><strong>Method:</strong> {paymentResult.data.method?.toUpperCase()}</p>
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
                className="test-btn"
                onClick={() => startPayment(scenario)}
              >
                <CreditCard size={20} />
                Test Payment
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="test-info">
        <h3>💡 Test Information</h3>
        <div className="info-grid">
          <div className="info-card">
            <h4>🔒 Security</h4>
            <p>All payments are simulated. No real money is charged.</p>
          </div>
          <div className="info-card">
            <h4>📱 Payment Methods</h4>
            <p>Test Credit/Debit Cards, UPI, and Net Banking options.</p>
          </div>
          <div className="info-card">
            <h4>✅ Success Rate</h4>
            <p>90% success rate simulation for realistic testing.</p>
          </div>
          <div className="info-card">
            <h4>⚡ Processing</h4>
            <p>3-second processing time to simulate real gateway.</p>
          </div>
        </div>
      </div>

      <div className="test-cards">
        <h3>🧪 Test Card Details</h3>
        <div className="cards-grid">
          <div className="test-card">
            <h4>Success Card</h4>
            <p><strong>Number:</strong> 4111 1111 1111 1111</p>
            <p><strong>Expiry:</strong> 12/25</p>
            <p><strong>CVV:</strong> 123</p>
          </div>
          <div className="test-card">
            <h4>Failure Card</h4>
            <p><strong>Number:</strong> 4000 0000 0000 0002</p>
            <p><strong>Expiry:</strong> 12/25</p>
            <p><strong>CVV:</strong> 123</p>
          </div>
          <div className="test-card">
            <h4>UPI Test</h4>
            <p><strong>UPI ID:</strong> test@paytm</p>
            <p><strong>Status:</strong> Always Success</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentTest
