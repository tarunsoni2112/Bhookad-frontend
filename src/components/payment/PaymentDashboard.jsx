import React, { useState, useEffect } from 'react'
import { 
  CreditCard, 
  CheckCircle, 
  XCircle, 
  Clock, 
  DollarSign,
  Calendar,
  TrendingUp,
  Eye,
  RefreshCw
} from 'lucide-react'
import razorpayService from '../../services/razorpayService'
import './Payment.css'

const PaymentDashboard = () => {
  const [payments, setPayments] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const loadPaymentData = async () => {
    try {
      setRefreshing(true)
      
      // Load payment history
      const historyResult = await razorpayService.getPaymentHistory()
      if (historyResult.success) {
        setPayments(historyResult.payments)
      }

      // Load analytics
      const analyticsResult = await razorpayService.getPaymentAnalytics()
      if (analyticsResult.success) {
        setAnalytics(analyticsResult.analytics)
      }

    } catch (error) {
      console.error('Error loading payment data:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadPaymentData()
  }, [])

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={20} className="text-green-500" />
      case 'failed':
        return <XCircle size={20} className="text-red-500" />
      case 'created':
      case 'pending':
        return <Clock size={20} className="text-yellow-500" />
      default:
        return <Clock size={20} className="text-gray-500" />
    }
  }

  const getStatusClass = (status) => {
    switch (status) {
      case 'completed':
        return 'status-success'
      case 'failed':
        return 'status-failed'
      case 'created':
      case 'pending':
        return 'status-pending'
      default:
        return 'status-unknown'
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatCurrency = (amount) => {
    return `₹${parseFloat(amount).toLocaleString('en-IN')}`
  }

  if (loading) {
    return (
      <div className="payment-dashboard">
        <div className="loading-state">
          <RefreshCw size={32} className="spinning" />
          <p>Loading payment data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="payment-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>💳 Payment Dashboard</h1>
          <p>Real-time payment tracking and analytics</p>
        </div>
        <button 
          className="refresh-btn"
          onClick={loadPaymentData}
          disabled={refreshing}
        >
          <RefreshCw size={20} className={refreshing ? 'spinning' : ''} />
          Refresh
        </button>
      </div>

      {/* Analytics Cards */}
      {analytics && (
        <div className="analytics-grid">
          <div className="analytics-card">
            <div className="card-icon">
              <DollarSign size={24} />
            </div>
            <div className="card-content">
              <h3>Total Revenue</h3>
              <div className="card-value">{formatCurrency(analytics.totalAmount)}</div>
              <div className="card-subtitle">{analytics.totalPayments} transactions</div>
            </div>
          </div>

          <div className="analytics-card">
            <div className="card-icon success">
              <CheckCircle size={24} />
            </div>
            <div className="card-content">
              <h3>Successful Payments</h3>
              <div className="card-value">{analytics.successfulPayments}</div>
              <div className="card-subtitle">{analytics.successRate}% success rate</div>
            </div>
          </div>

          <div className="analytics-card">
            <div className="card-icon failed">
              <XCircle size={24} />
            </div>
            <div className="card-content">
              <h3>Failed Payments</h3>
              <div className="card-value">{analytics.failedPayments}</div>
              <div className="card-subtitle">
                {analytics.totalPayments > 0 ? 
                  `${(analytics.failedPayments / analytics.totalPayments * 100).toFixed(1)}% failure rate` : 
                  'No failures'
                }
              </div>
            </div>
          </div>

          <div className="analytics-card">
            <div className="card-icon">
              <TrendingUp size={24} />
            </div>
            <div className="card-content">
              <h3>Average Transaction</h3>
              <div className="card-value">
                {analytics.totalPayments > 0 ? 
                  formatCurrency(analytics.totalAmount / analytics.totalPayments) : 
                  '₹0'
                }
              </div>
              <div className="card-subtitle">Per transaction</div>
            </div>
          </div>
        </div>
      )}

      {/* Payment History */}
      <div className="payment-history">
        <h2>Recent Transactions</h2>
        
        {payments.length === 0 ? (
          <div className="empty-state">
            <CreditCard size={48} />
            <h3>No payments yet</h3>
            <p>Your payment transactions will appear here</p>
          </div>
        ) : (
          <div className="payments-table">
            <div className="table-header">
              <div className="col-id">Payment ID</div>
              <div className="col-amount">Amount</div>
              <div className="col-purpose">Purpose</div>
              <div className="col-status">Status</div>
              <div className="col-date">Date</div>
              <div className="col-actions">Actions</div>
            </div>
            
            {payments.map((payment) => (
              <div key={payment.id} className="table-row">
                <div className="col-id">
                  <span className="payment-id">
                    {payment.payment_id || `DB_${payment.id.slice(0, 8)}`}
                  </span>
                </div>
                
                <div className="col-amount">
                  <span className="amount">{formatCurrency(payment.amount)}</span>
                  <span className="currency">{payment.currency}</span>
                </div>
                
                <div className="col-purpose">
                  <span className="purpose">{payment.purpose}</span>
                  {payment.package_type && (
                    <span className="package-type">{payment.package_type}</span>
                  )}
                </div>
                
                <div className="col-status">
                  <div className={`status-badge ${getStatusClass(payment.status)}`}>
                    {getStatusIcon(payment.status)}
                    <span>{payment.status}</span>
                  </div>
                </div>
                
                <div className="col-date">
                  <span className="date">{formatDate(payment.created_at)}</span>
                </div>
                
                <div className="col-actions">
                  <button 
                    className="view-btn"
                    onClick={() => console.log('View payment:', payment)}
                  >
                    <Eye size={16} />
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real-time Status */}
      <div className="realtime-status">
        <div className="status-card">
          <h3>🔴 Live Payment Status</h3>
          <div className="status-indicators">
            <div className="indicator">
              <div className="indicator-dot success"></div>
              <span>Razorpay Connected</span>
            </div>
            <div className="indicator">
              <div className="indicator-dot success"></div>
              <span>Database Connected</span>
            </div>
            <div className="indicator">
              <div className="indicator-dot warning"></div>
              <span>Test Mode Active</span>
            </div>
          </div>
          <p className="status-note">
            All payments are currently in test mode. Switch to live keys to receive real money.
          </p>
        </div>
      </div>
    </div>
  )
}

export default PaymentDashboard
