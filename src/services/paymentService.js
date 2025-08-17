import { supabase } from '../lib/supabase'

class PaymentService {
  // Create payment record
  async createPayment(paymentData) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        throw new Error('User not authenticated')
      }

      const payment = {
        payment_id: paymentData.paymentId,
        user_id: user.id,
        vendor_id: paymentData.vendorId || null,
        amount: paymentData.amount,
        currency: paymentData.currency || 'INR',
        purpose: paymentData.purpose,
        package_type: paymentData.packageType,
        payment_method: paymentData.method,
        status: paymentData.status || 'completed',
        gateway_response: paymentData.gatewayResponse || {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('payments')
        .insert([payment])
        .select()
        .single()

      if (error) {
        console.error('Payment creation error:', error)
        throw error
      }

      console.log('Payment record created:', data)
      return { success: true, payment: data }
    } catch (error) {
      console.error('Payment service error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get user payments
  async getUserPayments(userId = null) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user && !userId) {
        throw new Error('User not authenticated')
      }

      const targetUserId = userId || user.id

      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Get payments error:', error)
        throw error
      }

      return { success: true, payments: data }
    } catch (error) {
      console.error('Get payments error:', error)
      return { success: false, error: error.message }
    }
  }

  // Update payment status
  async updatePaymentStatus(paymentId, status, gatewayResponse = {}) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data, error } = await supabase
        .from('payments')
        .update({
          status: status,
          gateway_response: gatewayResponse,
          updated_at: new Date().toISOString()
        })
        .eq('payment_id', paymentId)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) {
        console.error('Payment update error:', error)
        throw error
      }

      return { success: true, payment: data }
    } catch (error) {
      console.error('Payment update error:', error)
      return { success: false, error: error.message }
    }
  }

  // Verify payment (simulate gateway verification)
  async verifyPayment(paymentId) {
    try {
      // Simulate payment verification with gateway
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // 95% success rate for simulation
      const isVerified = Math.random() > 0.05
      
      if (isVerified) {
        const result = await this.updatePaymentStatus(paymentId, 'verified', {
          verification_time: new Date().toISOString(),
          gateway_status: 'success',
          verification_id: `verify_${Date.now()}`
        })
        
        return { success: true, verified: true, ...result }
      } else {
        const result = await this.updatePaymentStatus(paymentId, 'failed', {
          verification_time: new Date().toISOString(),
          gateway_status: 'failed',
          error_code: 'VERIFICATION_FAILED'
        })
        
        return { success: true, verified: false, ...result }
      }
    } catch (error) {
      console.error('Payment verification error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get payment analytics
  async getPaymentAnalytics(userId = null) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user && !userId) {
        throw new Error('User not authenticated')
      }

      const targetUserId = userId || user.id

      const { data, error } = await supabase
        .from('payments')
        .select('amount, status, created_at, package_type')
        .eq('user_id', targetUserId)

      if (error) {
        console.error('Payment analytics error:', error)
        throw error
      }

      // Calculate analytics
      const analytics = {
        totalPayments: data.length,
        totalAmount: data.reduce((sum, payment) => sum + parseFloat(payment.amount), 0),
        successfulPayments: data.filter(p => p.status === 'completed' || p.status === 'verified').length,
        failedPayments: data.filter(p => p.status === 'failed').length,
        pendingPayments: data.filter(p => p.status === 'pending').length,
        monthlySpend: {},
        packageBreakdown: {}
      }

      // Monthly breakdown
      data.forEach(payment => {
        const month = new Date(payment.created_at).toISOString().slice(0, 7) // YYYY-MM
        analytics.monthlySpend[month] = (analytics.monthlySpend[month] || 0) + parseFloat(payment.amount)
      })

      // Package breakdown
      data.forEach(payment => {
        const pkg = payment.package_type || 'Other'
        analytics.packageBreakdown[pkg] = (analytics.packageBreakdown[pkg] || 0) + parseFloat(payment.amount)
      })

      analytics.successRate = analytics.totalPayments > 0 
        ? (analytics.successfulPayments / analytics.totalPayments * 100).toFixed(1)
        : 0

      return { success: true, analytics }
    } catch (error) {
      console.error('Payment analytics error:', error)
      return { success: false, error: error.message }
    }
  }

  // Process test payment (for development)
  async processTestPayment(paymentData) {
    try {
      console.log('Processing test payment:', paymentData)

      // For testing without auth, simulate the entire flow
      const paymentId = `pay_test_${Date.now()}`

      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000))

      // 90% success rate simulation
      const isSuccess = Math.random() > 0.1

      if (isSuccess) {
        // Try to create payment record if user is authenticated
        try {
          const createResult = await this.createPayment({
            paymentId: paymentId,
            amount: paymentData.amount,
            purpose: paymentData.purpose,
            packageType: paymentData.packageType,
            method: paymentData.method || 'test',
            status: 'completed',
            gatewayResponse: {
              test_mode: true,
              timestamp: new Date().toISOString(),
              success: true
            }
          })

          console.log('Payment record created:', createResult)
        } catch (authError) {
          console.log('Auth not available, continuing with simulation:', authError.message)
        }

        return {
          success: true,
          payment: {
            id: `db_${Date.now()}`,
            payment_id: paymentId,
            amount: paymentData.amount,
            status: 'completed'
          },
          verification: {
            success: true,
            verified: true
          }
        }
      } else {
        return {
          success: false,
          error: 'Payment failed due to insufficient funds or network error',
          payment: {
            payment_id: paymentId,
            status: 'failed'
          },
          verification: {
            success: true,
            verified: false
          }
        }
      }
    } catch (error) {
      console.error('Test payment error:', error)
      return {
        success: false,
        error: error.message,
        verification: {
          success: false,
          verified: false
        }
      }
    }
  }

  // Simulate Razorpay payment
  async simulateRazorpayPayment(options) {
    return new Promise((resolve, reject) => {
      // Simulate Razorpay checkout
      const mockRazorpay = {
        open: () => {
          // Simulate payment processing
          setTimeout(() => {
            const isSuccess = Math.random() > 0.1 // 90% success rate
            
            if (isSuccess) {
              const paymentResult = {
                razorpay_payment_id: `pay_${Date.now()}`,
                razorpay_order_id: `order_${Date.now()}`,
                razorpay_signature: `signature_${Date.now()}`
              }
              
              options.handler(paymentResult)
              resolve(paymentResult)
            } else {
              const error = {
                code: 'PAYMENT_FAILED',
                description: 'Payment failed due to insufficient funds',
                source: 'customer',
                step: 'payment_authentication',
                reason: 'payment_failed'
              }
              
              if (options.modal && options.modal.ondismiss) {
                options.modal.ondismiss()
              }
              
              reject(error)
            }
          }, 3000) // 3 second delay
        }
      }

      mockRazorpay.open()
    })
  }
}

export default new PaymentService()
