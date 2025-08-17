# 🔥 Razorpay Integration Setup Guide

## 📋 Complete Setup for Live Payments

### Step 1: Create Razorpay Account
1. Visit [https://razorpay.com](https://razorpay.com)
2. Click "Sign Up" 
3. Enter business details:
   - Business Name: **Bhookad**
   - Business Type: **Food & Beverage**
   - Website: **bhookad.com** (or your domain)
   - Business Category: **Marketplace/Platform**

### Step 2: Complete KYC Verification
1. **Business Documents Required:**
   - PAN Card
   - GST Certificate (if applicable)
   - Bank Account Details
   - Address Proof
   - Identity Proof

2. **Verification Process:**
   - Upload documents in Razorpay dashboard
   - Wait for verification (1-3 business days)
   - Get approval notification

### Step 3: Get API Keys

#### Test Keys (Already Integrated)
```javascript
// Current test keys in code
RAZORPAY_KEY_ID = "rzp_test_1234567890"
RAZORPAY_KEY_SECRET = "test_secret_key"
```

#### Live Keys (After KYC Approval)
```javascript
// Replace with your actual live keys
RAZORPAY_KEY_ID = "rzp_live_xxxxxxxxxx"
RAZORPAY_KEY_SECRET = "live_secret_xxxxxxxxxx"
```

### Step 4: Update Environment Variables

#### Create `.env` file in project root:
```bash
# Razorpay Configuration
VITE_RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxx
VITE_RAZORPAY_KEY_SECRET=live_secret_xxxxxxxxxx

# For backend (if using)
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxx
RAZORPAY_KEY_SECRET=live_secret_xxxxxxxxxx
```

#### Update RazorpayGateway.jsx:
```javascript
// Replace this line in RazorpayGateway.jsx
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_1234567890"
```

### Step 5: Bank Account Setup
1. **Add Bank Account in Razorpay Dashboard:**
   - Account Number
   - IFSC Code
   - Account Holder Name
   - Bank Name

2. **Settlement Configuration:**
   - **Auto Settlement**: Daily/Weekly
   - **Settlement Time**: 24 hours (default)
   - **Minimum Amount**: ₹100

### Step 6: Webhook Configuration

#### Add Webhook URL in Razorpay Dashboard:
```
https://yourdomain.com/api/razorpay/webhook
```

#### Webhook Events to Subscribe:
- `payment.captured`
- `payment.failed`
- `order.paid`
- `refund.created`

### Step 7: Test Live Integration

#### Test with Small Amounts:
```javascript
// Start with ₹1 payments
const testAmounts = [1, 10, 100]

// Use real cards for testing
const testCard = {
  number: "4111 1111 1111 1111", // Visa test card
  expiry: "12/25",
  cvv: "123"
}
```

### Step 8: Production Deployment

#### Update Code for Production:
```javascript
// In RazorpayGateway.jsx
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID

// Remove test mode warnings
// Update success messages
// Add proper error handling
```

## 💰 Pricing & Fees

### Razorpay Transaction Fees:
- **Credit/Debit Cards**: 2% + GST
- **UPI**: 0.7% + GST
- **Net Banking**: 0.9% + GST
- **Wallets**: 1.5% + GST

### Example Calculation:
```
Customer Payment: ₹1000
Razorpay Fee (2%): ₹20
GST (18%): ₹3.60
Total Deduction: ₹23.60
You Receive: ₹976.40
```

## 🔧 Backend Integration (Optional)

### Create Order API:
```javascript
// backend/routes/payment.js
app.post('/api/create-order', async (req, res) => {
  const { amount, currency = 'INR' } = req.body
  
  const order = await razorpay.orders.create({
    amount: amount * 100, // Convert to paise
    currency: currency,
    receipt: `receipt_${Date.now()}`
  })
  
  res.json(order)
})
```

### Verify Payment API:
```javascript
app.post('/api/verify-payment', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
  
  const sign = razorpay_order_id + "|" + razorpay_payment_id
  const expectedSign = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(sign.toString())
    .digest("hex")
  
  if (razorpay_signature === expectedSign) {
    // Payment verified - Update database
    res.json({ success: true })
  } else {
    res.status(400).json({ success: false })
  }
})
```

## 🚀 Go Live Checklist

### Before Going Live:
- [ ] KYC verification completed
- [ ] Bank account added and verified
- [ ] Live API keys obtained
- [ ] Environment variables updated
- [ ] Test payments successful
- [ ] Webhook configured
- [ ] Error handling implemented
- [ ] Success/failure flows tested

### After Going Live:
- [ ] Monitor first few transactions
- [ ] Check settlement in bank account
- [ ] Verify webhook notifications
- [ ] Test refund process
- [ ] Monitor dashboard analytics

## 📞 Support

### Razorpay Support:
- **Email**: support@razorpay.com
- **Phone**: +91-80-6190-6200
- **Documentation**: https://razorpay.com/docs/

### Integration Support:
- **Test Mode**: Unlimited testing
- **Live Mode**: Real money transactions
- **Dashboard**: Real-time analytics

## 🔒 Security Best Practices

1. **Never expose secret keys** in frontend code
2. **Use HTTPS** for all payment pages
3. **Validate payments** on backend
4. **Store minimal** payment data
5. **Use webhooks** for real-time updates
6. **Implement proper** error handling
7. **Log all transactions** for audit

---

## 🎯 Quick Start Commands

```bash
# Install dependencies
npm install razorpay

# Set environment variables
echo "VITE_RAZORPAY_KEY_ID=your_key_here" >> .env

# Test integration
npm run dev
# Visit: http://localhost:5173/test-razorpay

# Deploy to production
npm run build
```

**Ready to accept real payments! 💳🚀**
