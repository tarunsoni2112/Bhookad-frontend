import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, User, Phone } from 'lucide-react'
import './Auth.css'

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
    role: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState(1) // 1: Role selection, 2: Registration form
  
  const { signUpWithEmail, signInWithGoogle, createUserProfile } = useAuth()
  const navigate = useNavigate()

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleRoleSelection = (role) => {
    setFormData({ ...formData, role })
    setStep(2)
  }

  const handleEmailRegister = async (e) => {
    e.preventDefault()
    
    if (!formData.email || !formData.password || !formData.fullName || !formData.role) {
      setError('Please fill in all required fields')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Sign up the user
      const { data, error } = await signUpWithEmail(
        formData.email, 
        formData.password,
        {
          full_name: formData.fullName,
          role: formData.role
        }
      )
      
      if (error) {
        setError(error.message)
      } else if (data.user) {
        // Create user profile
        const profileData = {
          email: formData.email,
          full_name: formData.fullName,
          phone: formData.phone,
          role: formData.role
        }
        
        const { error: profileError } = await createUserProfile(data.user.id, profileData)
        
        if (profileError) {
          console.error('Profile creation error:', profileError)
          // User is still created, just profile creation failed
        }
        
        // Show success message
        setError('')
        alert('Registration successful! Please check your email to verify your account.')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleRegister = async () => {
    if (!formData.role) {
      setError('Please select your role first')
      return
    }

    setLoading(true)
    setError('')

    try {
      const { data, error } = await signInWithGoogle()

      if (error) {
        if (error.message.includes('provider is not enabled')) {
          setError('Google signup is not configured yet. Please use email/password registration.')
        } else {
          setError(error.message)
        }
      }
      // Google OAuth will redirect automatically
      // Role will be set in the callback
    } catch (err) {
      setError('Failed to sign up with Google. Please try email/password registration.')
    } finally {
      setLoading(false)
    }
  }

  if (step === 1) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Join Bhookad! 🍛</h1>
            <p>Choose your role to get started</p>
          </div>

          <div className="role-selection">
            <div 
              className="role-card"
              onClick={() => handleRoleSelection('vendor')}
            >
              <div className="role-icon">🏪</div>
              <h3>I'm a Vendor</h3>
              <p>List your street food business and connect with food lovers</p>
              <ul>
                <li>Create your business profile</li>
                <li>Showcase your specialties</li>
                <li>Connect with vloggers</li>
                <li>Grow your customer base</li>
              </ul>
            </div>

            <div 
              className="role-card"
              onClick={() => handleRoleSelection('vlogger')}
            >
              <div className="role-icon">📹</div>
              <h3>I'm a Vlogger</h3>
              <p>Discover amazing street food and create content</p>
              <ul>
                <li>Find unique vendors</li>
                <li>Create food content</li>
                <li>Build your audience</li>
                <li>Collaborate with vendors</li>
              </ul>
            </div>
          </div>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Create Your Account 🍛</h1>
          <p>
            Joining as a <strong>{formData.role}</strong>
            <button 
              className="change-role-btn"
              onClick={() => setStep(1)}
            >
              Change
            </button>
          </p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailRegister} className="auth-form">
          <div className="form-group">
            <label htmlFor="fullName">Full Name *</label>
            <div className="input-with-icon">
              <User size={20} />
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <div className="input-with-icon">
              <Mail size={20} />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <div className="input-with-icon">
              <Phone size={20} />
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="Enter your phone number"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <div className="input-with-icon">
              <Lock size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Create a password (min 6 characters)"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password *</label>
            <div className="input-with-icon">
              <Lock size={20} />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="Confirm your password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary auth-btn"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <button
          onClick={handleGoogleRegister}
          className="btn-google"
          disabled={loading}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
