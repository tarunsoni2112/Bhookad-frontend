import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID

export const useRazorpay = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const createSubscription = async (planId) => {
    try {
      setLoading(true)
      setError('')

      if (!user) {
        throw new Error('Please login to subscribe')
      }

      // Get plan details
      const { data: plan, error: planError } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('id', planId)
        .single()

      if (planError) throw planError

      // For free plans, create subscription directly
      if (plan.price === 0) {
        return await createFreeSubscription(plan)
      }

      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        throw new Error('Failed to load payment gateway')
      }

      // Create Razorpay order
      const orderData = await createRazorpayOrder(plan)
      
      // Configure Razorpay options
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Bhookad',
        description: `${plan.name} Subscription`,
        order_id: orderData.id,
        handler: async (response) => {
          await handlePaymentSuccess(response, plan)
        },
        prefill: {
          name: user.user_metadata?.full_name || user.email?.split('@')[0],
          email: user.email,
          contact: user.phone || ''
        },
        theme: {
          color: '#FF6B35'
        },
        modal: {
          ondismiss: () => {
            setLoading(false)
            setError('Payment cancelled')
          }
        }
      }

      // Open Razorpay checkout
      const razorpay = new window.Razorpay(options)
      razorpay.open()

    } catch (err) {
      console.error('Subscription error:', err)
      setError(err.message)
      setLoading(false)
    }
  }

  const createRazorpayOrder = async (plan) => {
    // In production, this should be done on backend
    // For now, we'll simulate order creation
    return {
      id: `order_${Date.now()}`,
      amount: Math.round(plan.price * 100), // Convert to paise
      currency: 'INR'
    }
  }

  const createFreeSubscription = async (plan) => {
    try {
      const endDate = new Date()
      endDate.setDate(endDate.getDate() + plan.duration_days)

      const { data, error } = await supabase
        .from('user_subscriptions')
        .insert({
          user_id: user.id,
          plan_id: plan.id,
          status: 'active',
          current_period_end: endDate.toISOString(),
          next_billing_date: endDate.toISOString()
        })
        .select()
        .single()

      if (error) throw error

      setLoading(false)
      return {
        success: true,
        subscription: data,
        message: `${plan.name} activated successfully!`
      }
    } catch (error) {
      setLoading(false)
      throw error
    }
  }

  const handlePaymentSuccess = async (paymentResponse, plan) => {
    try {
      // Verify payment (in production, do this on backend)
      console.log('Payment successful:', paymentResponse)

      const endDate = new Date()
      endDate.setDate(endDate.getDate() + plan.duration_days)

      // Create subscription record
      const { data, error } = await supabase
        .from('user_subscriptions')
        .insert({
          user_id: user.id,
          plan_id: plan.id,
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          status: 'active',
          current_period_end: endDate.toISOString(),
          next_billing_date: endDate.toISOString()
        })
        .select()
        .single()

      if (error) throw error

      setLoading(false)
      return {
        success: true,
        subscription: data,
        message: `${plan.name} activated successfully!`
      }
    } catch (error) {
      setLoading(false)
      setError('Failed to activate subscription')
      throw error
    }
  }

  const getCurrentSubscription = async () => {
    try {
      if (!user) return null

      const { data, error } = await supabase
        .from('user_subscriptions')
        .select(`
          *,
          subscription_plans (*)
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .gte('current_period_end', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return data
    } catch (error) {
      console.error('Error fetching subscription:', error)
      return null
    }
  }

  const cancelSubscription = async (subscriptionId) => {
    try {
      setLoading(true)
      setError('')

      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          status: 'cancelled',
          auto_renewal: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', subscriptionId)
        .eq('user_id', user.id)

      if (error) throw error

      setLoading(false)
      return { success: true, message: 'Subscription cancelled successfully' }
    } catch (error) {
      setLoading(false)
      setError('Failed to cancel subscription')
      throw error
    }
  }

  const getSubscriptionPlans = async (role = null) => {
    try {
      let query = supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('price', { ascending: true })

      if (role) {
        query = query.eq('role', role)
      }

      const { data, error } = await query
      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching plans:', error)
      return []
    }
  }

  return {
    loading,
    error,
    createSubscription,
    getCurrentSubscription,
    cancelSubscription,
    getSubscriptionPlans
  }
}
