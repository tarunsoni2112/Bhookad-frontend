import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { Upload, MapPin, Phone, User, Camera } from 'lucide-react'

const ProfileSetup = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
    role: '',
    food_preferences: []
  })
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { user, fetchUserProfile } = useAuth()
  const navigate = useNavigate()

  const foodPreferenceOptions = [
    'Street Food', 'North Indian', 'South Indian', 'Chinese', 'Italian',
    'Fast Food', 'Desserts', 'Beverages', 'Healthy Food', 'Spicy Food'
  ]

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }

    // Pre-fill with Google data
    setFormData(prev => ({
      ...prev,
      name: user.user_metadata?.full_name || user.email?.split('@')[0] || ''
    }))

    // Set Google avatar as preview
    if (user.user_metadata?.avatar_url) {
      setAvatarPreview(user.user_metadata.avatar_url)
    }
  }, [user, navigate])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleFoodPreferenceChange = (preference) => {
    setFormData(prev => ({
      ...prev,
      food_preferences: prev.food_preferences.includes(preference)
        ? prev.food_preferences.filter(p => p !== preference)
        : [...prev.food_preferences, preference]
    }))
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Avatar file size should be less than 5MB')
        return
      }

      setAvatarFile(file)
      const reader = new FileReader()
      reader.onload = (e) => setAvatarPreview(e.target.result)
      reader.readAsDataURL(file)
    }
  }

  const uploadAvatar = async () => {
    if (!avatarFile) return null

    setUploadingAvatar(true)
    try {
      const fileExt = avatarFile.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`

      const { data, error } = await supabase.storage
        .from('avatars')
        .upload(fileName, avatarFile)

      if (error) throw error

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName)

      return publicUrl
    } catch (error) {
      console.error('Error uploading avatar:', error)
      setError('Failed to upload avatar')
      return null
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      // Validate required fields
      if (!formData.name || !formData.phone || !formData.city || !formData.role) {
        setError('Please fill in all required fields (Name, Phone, City, Role)')
        setLoading(false)
        return
      }

      // Upload avatar if selected
      let avatarUrl = avatarPreview // Keep Google avatar if no new file
      if (avatarFile) {
        avatarUrl = await uploadAvatar()
        if (!avatarUrl) {
          setLoading(false)
          return // Error already set in uploadAvatar
        }
      }

      // Update user profile
      const { error: updateError } = await supabase
        .from('users')
        .update({
          name: formData.name,
          phone: formData.phone,
          city: formData.city,
          role: formData.role,
          food_preferences: formData.food_preferences,
          avatar_url: avatarUrl,
          profile_completed: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)

      if (updateError) {
        throw updateError
      }

      // Show success message
      setSuccess('Profile setup complete! Redirecting...')

      // Refresh user profile
      await fetchUserProfile(user.id)

      // Redirect based on role after short delay
      setTimeout(() => {
        switch (formData.role) {
          case 'vendor':
            navigate('/bite/vendor-dashboard')
            break
          case 'vlogger':
            navigate('/bite/vlogger-dashboard')
            break
          case 'homechef':
            navigate('/bite/homechef-dashboard')
            break
          default:
            navigate('/bite')
        }
      }, 1500)

    } catch (error) {
      console.error('Error updating profile:', error)
      setError('Failed to update profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FCA5A5, #FDE68A)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '40px',
        maxWidth: '500px',
        width: '100%',
        boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ 
            fontSize: '2rem', 
            fontWeight: '800', 
            color: '#333',
            marginBottom: '10px'
          }}>
            Complete Your Profile 🎉
          </h1>
          <p style={{ color: '#666', fontSize: '1.1rem' }}>
            Tell us a bit about yourself to get started
          </p>
        </div>

        {error && (
          <div style={{
            background: '#fee2e2',
            border: '1px solid #fecaca',
            borderRadius: '12px',
            padding: '15px',
            marginBottom: '20px',
            color: '#dc2626',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Full Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: '1rem',
                outline: 'none',
                transition: 'border-color 0.3s ease'
              }}
              onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Phone Number *
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: '1rem',
                outline: 'none',
                transition: 'border-color 0.3s ease'
              }}
              onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Address
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: '1rem',
                outline: 'none',
                transition: 'border-color 0.3s ease'
              }}
              onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>

          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '8px', 
                fontWeight: '600',
                color: '#333'
              }}>
                City
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'border-color 0.3s ease'
                }}
                onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '8px', 
                fontWeight: '600',
                color: '#333'
              }}>
                State
              </label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'border-color 0.3s ease'
                }}
                onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '12px', 
              fontWeight: '600',
              color: '#333'
            }}>
              I want to use Bhookad as: *
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(() => {
                const options = [
                  { value: 'vendor', label: '🍲 Food Vendor - Promote my food business', color: '#FF6B35' },
                  { value: 'vlogger', label: '🎥 Food Vlogger - Create content and earn', color: '#f7931e' },
                  { value: 'homechef', label: '🏠 Home Chef - Cook and sell homemade food', color: '#10B981' },
                  { value: 'user', label: '👀 Food Explorer - Discover amazing food', color: '#FCA5A5' }
                ]
                console.log('🔍 ProfileSetup role options:', options)
                return options
              })().map((option) => (
                <label
                  key={option.value}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '16px',
                    border: `2px solid ${formData.role === option.value ? option.color : '#e5e7eb'}`,
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    background: formData.role === option.value ? `${option.color}15` : 'white'
                  }}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={formData.role === option.value}
                    onChange={handleInputChange}
                    style={{ marginRight: '12px' }}
                  />
                  <span style={{ fontSize: '1rem', fontWeight: '500' }}>
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              background: loading ? '#ccc' : 'linear-gradient(135deg, #FF6B35, #f7931e)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            {loading ? 'Setting up your profile...' : 'Complete Setup 🚀'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ProfileSetup
