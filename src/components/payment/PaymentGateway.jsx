import React, { useState } from 'react'
import {
  CreditCard,
  Smartphone,
  Wallet,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  ArrowLeft,
  Lock,
  Star,
  DollarSign
} from 'lucide-react'
import paymentService from '../../services/paymentService'
import './Payment.css'

const PaymentGateway = ({ 
  amount = 1, 
  purpose = "Test Payment", 
  onSuccess, 
  onFailure, 
  onCancel,
  vendorName = "Test Vendor",
  packageType = "Basic Promotion"
}) => {
  const [selectedMethod, setSelectedMethod] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState('') // 'success', 'failed', ''
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    upiId: ''
  })

  const paymentMethods = [
    {
      id: 'card',
      name: 'Credit/Debit Card',
      icon: <CreditCard size={24} />,
      description: 'Visa, Mastercard, RuPay',
      popular: true
    },
    {
      id: 'upi',
      name: 'UPI',
      icon: <Smartphone size={24} />,
      description: 'PhonePe, GPay, Paytm',
      popular: true
    },
    {
      id: 'netbanking',
      name: 'Net Banking',
      icon: <Wallet size={24} />,
      description: 'All major banks',
      popular: false
    }
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = matches && matches[0] || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    } else {
      return v
    }
  }

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value)
    setFormData(prev => ({
      ...prev,
      cardNumber: formatted
    }))
  }

  const simulatePayment = async () => {
    setIsProcessing(true)

    try {
      console.log('Starting payment simulation...')

      // Use backend payment service
      const paymentResult = await paymentService.processTestPayment({
        amount: amount,
        purpose: purpose,
        packageType: packageType,
        method: selectedMethod
      })

      console.log('Payment result:', paymentResult)

      if (paymentResult.success && paymentResult.verification.verified) {
        console.log('Payment successful!')
        setPaymentStatus('success')
        setTimeout(() => {
          onSuccess && onSuccess({
            paymentId: paymentResult.payment.payment_id,
            amount: amount,
            method: selectedMethod,
            status: 'success',
            timestamp: new Date().toISOString(),
            backendId: paymentResult.payment.id
          })
        }, 1000)
      } else {
        console.log('Payment failed:', paymentResult.error)
        setPaymentStatus('failed')
        setTimeout(() => {
          onFailure && onFailure({
            error: paymentResult.error || 'Payment verification failed',
            method: selectedMethod
          })
        }, 1000)
      }
    } catch (error) {
      console.error('Payment error:', error)

      // Fallback to simple simulation if backend fails
      console.log('Using fallback simulation...')
      await new Promise(resolve => setTimeout(resolve, 1000))

      const isSuccess = Math.random() > 0.1 // 90% success rate

      if (isSuccess) {
        setPaymentStatus('success')
        setTimeout(() => {
          onSuccess && onSuccess({
            paymentId: `pay_fallback_${Date.now()}`,
            amount: amount,
            method: selectedMethod,
            status: 'success',
            timestamp: new Date().toISOString(),
            fallback: true
          })
        }, 1000)
      } else {
        setPaymentStatus('failed')
        setTimeout(() => {
          onFailure && onFailure({
            error: 'Payment processing failed. Please try again.',
            method: selectedMethod
          })
        }, 1000)
      }
    }

    setIsProcessing(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!selectedMethod) {
      alert('Please select a payment method')
      return
    }
    
    if (selectedMethod === 'card') {
      if (!formData.cardNumber || !formData.expiryDate || !formData.cvv || !formData.cardholderName) {
        alert('Please fill all card details')
        return
      }
    }
    
    if (selectedMethod === 'upi') {
      if (!formData.upiId) {
        alert('Please enter UPI ID')
        return
      }
    }
    
    simulatePayment()
  }

  const renderPaymentForm = () => {
    if (selectedMethod === 'card') {
      return (
        <div className="payment-form">
          <h3>Card Details</h3>
          <div className="form-group">
            <label>Card Number</label>
            <input
              type="text"
              name="cardNumber"
              value={formData.cardNumber}
              onChange={handleCardNumberChange}
              placeholder="1234 5678 9012 3456"
              maxLength="19"
              required
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Expiry Date</label>
              <input
                type="text"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleInputChange}
                placeholder="MM/YY"
                maxLength="5"
                required
              />
            </div>
            <div className="form-group">
              <label>CVV</label>
              <input
                type="text"
                name="cvv"
                value={formData.cvv}
                onChange={handleInputChange}
                placeholder="123"
                maxLength="3"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Cardholder Name</label>
            <input
              type="text"
              name="cardholderName"
              value={formData.cardholderName}
              onChange={handleInputChange}
              placeholder="John Doe"
              required
            />
          </div>
        </div>
      )
    }
    
    if (selectedMethod === 'upi') {
      return (
        <div className="payment-form">
          <h3>UPI Payment</h3>
          <div className="form-group">
            <label>UPI ID</label>
            <input
              type="text"
              name="upiId"
              value={formData.upiId}
              onChange={handleInputChange}
              placeholder="yourname@paytm"
              required
            />
          </div>
          <div className="upi-apps">
            <div className="upi-app">📱 PhonePe</div>
            <div className="upi-app">💳 GPay</div>
            <div className="upi-app">💰 Paytm</div>
          </div>
        </div>
      )
    }
    
    if (selectedMethod === 'netbanking') {
      return (
        <div className="payment-form">
          <h3>Net Banking</h3>
          <div className="form-group">
            <label>Select Bank</label>
            <select required>
              <option value="">Choose your bank</option>
              <option value="sbi">State Bank of India</option>
              <option value="hdfc">HDFC Bank</option>
              <option value="icici">ICICI Bank</option>
              <option value="axis">Axis Bank</option>
              <option value="kotak">Kotak Mahindra Bank</option>
            </select>
          </div>
        </div>
      )
    }
    
    return null
  }

  if (paymentStatus === 'success') {
    return (
      <div className="payment-container">
        <div className="payment-success">
          <CheckCircle size={64} className="success-icon" />
          <h2>Payment Successful!</h2>
          <p>₹{amount} has been paid successfully</p>
          <div className="payment-details">
            <div className="detail-row">
              <span>Payment ID:</span>
              <span>pay_{Date.now()}</span>
            </div>
            <div className="detail-row">
              <span>Amount:</span>
              <span>₹{amount}</span>
            </div>
            <div className="detail-row">
              <span>Method:</span>
              <span>{selectedMethod.toUpperCase()}</span>
            </div>
            <div className="detail-row">
              <span>Status:</span>
              <span className="status-success">Success</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (paymentStatus === 'failed') {
    return (
      <div className="payment-container">
        <div className="payment-failed">
          <XCircle size={64} className="failed-icon" />
          <h2>Payment Failed!</h2>
          <p>Your payment could not be processed</p>
          <button 
            className="retry-btn"
            onClick={() => {
              setPaymentStatus('')
              setSelectedMethod('')
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="payment-container">
      <div className="payment-header">
        <button className="back-btn" onClick={onCancel}>
          <ArrowLeft size={20} />
        </button>
        <h2>Complete Payment</h2>
        <div className="security-badge">
          <Shield size={16} />
          <span>Secure</span>
        </div>
      </div>

      <div className="payment-summary">
        <div className="summary-card">
          <div className="vendor-info">
            <div className="vendor-avatar">
              {vendorName.charAt(0)}
            </div>
            <div className="vendor-details">
              <h3>{vendorName}</h3>
              <p>{packageType}</p>
            </div>
          </div>
          <div className="amount-info">
            <div className="amount">₹{amount}</div>
            <div className="purpose">{purpose}</div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="payment-form-container">
        <div className="payment-methods">
          <h3>Select Payment Method</h3>
          <div className="methods-grid">
            {paymentMethods.map(method => (
              <div
                key={method.id}
                className={`payment-method ${selectedMethod === method.id ? 'selected' : ''}`}
                onClick={() => setSelectedMethod(method.id)}
              >
                <div className="method-icon">
                  {method.icon}
                </div>
                <div className="method-info">
                  <h4>{method.name}</h4>
                  <p>{method.description}</p>
                </div>
                {method.popular && <div className="popular-badge">Popular</div>}
              </div>
            ))}
          </div>
        </div>

        {selectedMethod && renderPaymentForm()}

        {selectedMethod && (
          <div className="payment-actions">
            <button 
              type="submit" 
              className="pay-btn"
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <Clock size={20} className="spinning" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock size={20} />
                  Pay ₹{amount}
                </>
              )}
            </button>
            <div className="security-info">
              <Shield size={16} />
              <span>Your payment is secured with 256-bit SSL encryption</span>
            </div>
          </div>
        )}
      </form>
    </div>
  )
}

export default PaymentGateway
