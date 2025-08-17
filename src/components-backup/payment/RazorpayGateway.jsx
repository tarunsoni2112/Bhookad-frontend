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
  DollarSign,
  AlertCircle
} from 'lucide-react'
import razorpayService from '../../services/razorpayService'
import './Payment.css'

const RazorpayGateway = ({ 
  amount = 1, 
  purpose = "Test Payment", 
  onSuccess, 
  onFailure, 
  onCancel,
  vendorName = "Test Vendor",
  packageType = "Basic Promotion"
}) => {
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState('') // 'success', 'failed', ''
  const [error, setError] = useState('')

  // Razorpay Key - Will use your real key when you provide it
  const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_1DP5mmOlF5G5ag" // Default test key

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => {
        resolve(true)
      }
      script.onerror = () => {
        resolve(false)
      }
      document.body.appendChild(script)
    })
  }

  const createOrder = async () => {
    try {
      console.log('Creating order for amount:', amount)

      const orderResult = await razorpayService.createOrder({
        amount: amount,
        currency: 'INR',
        purpose: purpose,
        packageType: packageType
      })

      if (!orderResult.success) {
        throw new Error(orderResult.error || 'Failed to create order')
      }

      console.log('Order created:', orderResult.order)
      return orderResult.order
    } catch (error) {
      console.error('Create order error:', error)
      throw new Error(error.message || 'Failed to create order')
    }
  }

  const verifyPayment = async (paymentData) => {
    try {
      console.log('Verifying payment:', paymentData)

      const verificationResult = await razorpayService.verifyPayment(paymentData)

      if (!verificationResult.success) {
        throw new Error(verificationResult.error || 'Payment verification failed')
      }

      console.log('Payment verified:', verificationResult)
      return verificationResult
    } catch (error) {
      console.error('Payment verification error:', error)
      throw new Error(error.message || 'Payment verification failed')
    }
  }

  const handleRazorpayPayment = async () => {
    setIsProcessing(true)
    setError('')

    try {
      // Load Razorpay script
      const res = await loadRazorpay()
      
      if (!res) {
        throw new Error('Razorpay SDK failed to load. Please check your internet connection.')
      }

      // Create order
      const order = await createOrder()

      // Razorpay options
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'Bhookad',
        description: purpose,
        image: '/logo.png', // Add your logo
        order_id: order.id,
        handler: async function (response) {
          try {
            // Verify payment
            const verification = await verifyPayment(response)
            
            if (verification.success) {
              setPaymentStatus('success')
              setTimeout(() => {
                onSuccess && onSuccess({
                  paymentId: response.razorpay_payment_id,
                  orderId: response.razorpay_order_id,
                  signature: response.razorpay_signature,
                  amount: amount,
                  status: 'success',
                  timestamp: new Date().toISOString(),
                  gateway: 'razorpay'
                })
              }, 1500)
            } else {
              throw new Error('Payment verification failed')
            }
          } catch (error) {
            setPaymentStatus('failed')
            setError(error.message)
            setTimeout(() => {
              onFailure && onFailure({
                error: error.message,
                paymentId: response.razorpay_payment_id
              })
            }, 1500)
          }
        },
        prefill: {
          name: vendorName,
          email: 'vendor@bhookad.com',
          contact: '9999999999'
        },
        notes: {
          purpose: purpose,
          package_type: packageType,
          vendor_name: vendorName
        },
        theme: {
          color: '#ff6b35'
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false)
            onCancel && onCancel()
          }
        }
      }

      // Open Razorpay checkout
      const paymentObject = new window.Razorpay(options)
      paymentObject.open()

    } catch (error) {
      console.error('Payment error:', error)
      setError(error.message)
      setIsProcessing(false)
      
      setTimeout(() => {
        onFailure && onFailure({
          error: error.message
        })
      }, 1000)
    }
  }

  if (paymentStatus === 'success') {
    return (
      <div className="payment-container">
        <div className="payment-success">
          <CheckCircle size={64} className="success-icon" />
          <h2>Payment Successful! 🎉</h2>
          <p>₹{amount} has been paid successfully via Razorpay</p>
          <div className="payment-details">
            <div className="detail-row">
              <span>Gateway:</span>
              <span>Razorpay</span>
            </div>
            <div className="detail-row">
              <span>Amount:</span>
              <span>₹{amount}</span>
            </div>
            <div className="detail-row">
              <span>Status:</span>
              <span className="status-success">Success</span>
            </div>
            <div className="detail-row">
              <span>Mode:</span>
              <span>Test Mode</span>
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
          <p>{error || 'Your payment could not be processed'}</p>
          <button 
            className="retry-btn"
            onClick={() => {
              setPaymentStatus('')
              setError('')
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
        <h2>Razorpay Payment</h2>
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

      <div className="razorpay-info">
        <div className="info-card">
          <h3>🔒 Secure Payment by Razorpay</h3>
          <div className="payment-methods-info">
            <div className="method-item">
              <CreditCard size={20} />
              <span>Credit/Debit Cards</span>
            </div>
            <div className="method-item">
              <Smartphone size={20} />
              <span>UPI (PhonePe, GPay, Paytm)</span>
            </div>
            <div className="method-item">
              <Wallet size={20} />
              <span>Net Banking & Wallets</span>
            </div>
          </div>
          
          <div className="test-mode-warning">
            <AlertCircle size={20} />
            <div>
              <h4>Test Mode Active</h4>
              <p>This is a test payment. No real money will be charged.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="payment-actions">
        <button 
          className="razorpay-btn"
          onClick={handleRazorpayPayment}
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
              Pay ₹{amount} with Razorpay
            </>
          )}
        </button>
        
        {error && (
          <div className="error-message">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}
        
        <div className="security-info">
          <Shield size={16} />
          <span>Powered by Razorpay - India's most trusted payment gateway</span>
        </div>
      </div>
    </div>
  )
}

export default RazorpayGateway
