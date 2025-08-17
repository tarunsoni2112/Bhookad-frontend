import { supabase } from '../lib/supabase'

class RazorpayService {
  constructor() {
    // Use environment variable or fallback to test key
    this.keyId = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag'
    this.baseURL = import.meta.env.VITE_API_URL || 'https://api.razorpay.com/v1'
  }

  // Create Razorpay order
  async createOrder(orderData) {
    try {
      console.log('Creating Razorpay order:', orderData)
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Create order in our database first
      const { data: dbOrder, error: dbError } = await supabase
        .from('payments')
        .insert([{
          user_id: user.id,
          amount: orderData.amount,
          currency: orderData.currency || 'INR',
          purpose: orderData.purpose,
          package_type: orderData.packageType,
          status: 'created',
          payment_method: 'razorpay',
          gateway_response: {
            order_creation_time: new Date().toISOString(),
            test_mode: true
          }
        }])
        .select()
        .single()

      if (dbError) {
        console.error('Database error:', dbError)
        throw new Error('Failed to create order in database')
      }

      // For MVP, we'll simulate Razorpay order creation
      // In production, this would call Razorpay API
      const razorpayOrder = {
        id: `order_${Date.now()}`,
        entity: 'order',
        amount: orderData.amount * 100, // Convert to paise
        amount_paid: 0,
        amount_due: orderData.amount * 100,
        currency: orderData.currency || 'INR',
        receipt: `receipt_${dbOrder.id}`,
        status: 'created',
        attempts: 0,
        notes: {
          purpose: orderData.purpose,
          package_type: orderData.packageType,
          db_order_id: dbOrder.id
        },
        created_at: Math.floor(Date.now() / 1000)
      }

      // Update our database with Razorpay order ID
      await supabase
        .from('payments')
        .update({
          payment_id: razorpayOrder.id,
          gateway_response: {
            ...dbOrder.gateway_response,
            razorpay_order: razorpayOrder
          }
        })
        .eq('id', dbOrder.id)

      console.log('Order created successfully:', razorpayOrder)
      return { success: true, order: razorpayOrder, dbOrder }

    } catch (error) {
      console.error('Create order error:', error)
      return { success: false, error: error.message }
    }
  }

  // Verify payment
  async verifyPayment(paymentData) {
    try {
      console.log('Verifying payment:', paymentData)

      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Find the payment record
      const { data: payment, error: findError } = await supabase
        .from('payments')
        .select('*')
        .eq('payment_id', paymentData.razorpay_order_id)
        .eq('user_id', user.id)
        .single()

      if (findError || !payment) {
        throw new Error('Payment record not found')
      }

      // In production, verify signature with Razorpay
      // For MVP, we'll simulate successful verification
      const isVerified = this.simulateSignatureVerification(paymentData)

      if (isVerified) {
        // Update payment status to completed
        const { data: updatedPayment, error: updateError } = await supabase
          .from('payments')
          .update({
            status: 'completed',
            gateway_response: {
              ...payment.gateway_response,
              razorpay_payment_id: paymentData.razorpay_payment_id,
              razorpay_signature: paymentData.razorpay_signature,
              verification_time: new Date().toISOString(),
              verified: true
            },
            updated_at: new Date().toISOString()
          })
          .eq('id', payment.id)
          .select()
          .single()

        if (updateError) {
          throw new Error('Failed to update payment status')
        }

        console.log('Payment verified successfully:', updatedPayment)
        return { 
          success: true, 
          verified: true, 
          payment: updatedPayment,
          message: 'Payment verified successfully'
        }
      } else {
        // Update payment status to failed
        await supabase
          .from('payments')
          .update({
            status: 'failed',
            gateway_response: {
              ...payment.gateway_response,
              verification_failed: true,
              verification_time: new Date().toISOString(),
              error: 'Signature verification failed'
            }
          })
          .eq('id', payment.id)

        throw new Error('Payment signature verification failed')
      }

    } catch (error) {
      console.error('Verify payment error:', error)
      return { success: false, error: error.message }
    }
  }

  // Simulate signature verification (replace with real verification in production)
  simulateSignatureVerification(paymentData) {
    // In production, use crypto to verify signature:
    // const crypto = require('crypto')
    // const expectedSignature = crypto
    //   .createHmac('sha256', RAZORPAY_KEY_SECRET)
    //   .update(paymentData.razorpay_order_id + "|" + paymentData.razorpay_payment_id)
    //   .digest('hex')
    // return expectedSignature === paymentData.razorpay_signature

    // For MVP testing, 95% success rate
    return Math.random() > 0.05
  }

  // Get payment history
  async getPaymentHistory() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data: payments, error } = await supabase
        .from('payments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        throw new Error('Failed to fetch payment history')
      }

      return { success: true, payments }
    } catch (error) {
      console.error('Get payment history error:', error)
      return { success: false, error: error.message }
    }
  }

  // Handle webhook (for production)
  async handleWebhook(webhookData) {
    try {
      console.log('Processing webhook:', webhookData)

      const event = webhookData.event
      const payment = webhookData.payload.payment.entity

      if (event === 'payment.captured') {
        // Update payment status in database
        await supabase
          .from('payments')
          .update({
            status: 'captured',
            gateway_response: {
              webhook_received: true,
              webhook_time: new Date().toISOString(),
              payment_entity: payment
            }
          })
          .eq('payment_id', payment.order_id)

        console.log('Webhook processed successfully')
        return { success: true }
      }

      return { success: true, message: 'Webhook event not handled' }
    } catch (error) {
      console.error('Webhook error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get payment analytics
  async getPaymentAnalytics() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data: payments, error } = await supabase
        .from('payments')
        .select('amount, status, created_at, package_type')
        .eq('user_id', user.id)

      if (error) {
        throw new Error('Failed to fetch analytics')
      }

      const analytics = {
        totalPayments: payments.length,
        totalAmount: payments.reduce((sum, p) => sum + parseFloat(p.amount), 0),
        successfulPayments: payments.filter(p => p.status === 'completed').length,
        failedPayments: payments.filter(p => p.status === 'failed').length,
        successRate: payments.length > 0 ? 
          (payments.filter(p => p.status === 'completed').length / payments.length * 100).toFixed(1) : 0
      }

      return { success: true, analytics }
    } catch (error) {
      console.error('Analytics error:', error)
      return { success: false, error: error.message }
    }
  }
}

export default new RazorpayService()
