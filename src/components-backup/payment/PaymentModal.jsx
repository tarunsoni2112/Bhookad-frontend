import React, { useState } from 'react'
import { X } from 'lucide-react'
import PaymentGateway from './PaymentGateway'
import './Payment.css'

const PaymentModal = ({ 
  isOpen, 
  onClose, 
  amount, 
  purpose, 
  vendorName,
  packageType,
  onPaymentSuccess,
  onPaymentFailure 
}) => {
  const [paymentResult, setPaymentResult] = useState(null)

  const handlePaymentSuccess = (result) => {
    setPaymentResult({ type: 'success', data: result })
    
    // Call parent success handler
    if (onPaymentSuccess) {
      onPaymentSuccess(result)
    }
    
    // Auto close after 3 seconds
    setTimeout(() => {
      onClose()
      setPaymentResult(null)
    }, 3000)
  }

  const handlePaymentFailure = (error) => {
    setPaymentResult({ type: 'failure', data: error })
    
    // Call parent failure handler
    if (onPaymentFailure) {
      onPaymentFailure(error)
    }
  }

  const handleClose = () => {
    onClose()
    setPaymentResult(null)
  }

  if (!isOpen) return null

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <button className="modal-close-btn" onClick={handleClose}>
          <X size={24} />
        </button>
        
        <PaymentGateway
          amount={amount}
          purpose={purpose}
          vendorName={vendorName}
          packageType={packageType}
          onSuccess={handlePaymentSuccess}
          onFailure={handlePaymentFailure}
          onCancel={handleClose}
        />
      </div>
    </div>
  )
}

export default PaymentModal
