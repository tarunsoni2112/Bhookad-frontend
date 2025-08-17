import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Upload, MapPin, Phone, User, Camera, Check } from 'lucide-react'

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

  const roleOptions = [
    {
      value: 'vendor',
      label: '🍲 Food Vendor',
      description: 'I want to promote my food stall/business',
      color: '#FF6B35'
    },
    {
      value: 'vlogger',
      label: '🎥 Food Vlogger',
      description: 'I want to create content and earn money',
      color: '#f7931e'
    },
    {
      value: 'homechef',
      label: '🏠 Home Chef',
      description: 'I want to cook and sell homemade food',
      color: '#10B981'
    },
    {
      value: 'user',
      label: '👀 Food Explorer',
      description: 'I want to discover amazing food places',
      color: '#FCA5A5'
    }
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

      // Try to update user profile in database with fallback
      console.log('💾 Updating user profile in database...')

      try {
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

        console.log('✅ Profile updated successfully in database')

        // Refresh user profile from database
        await fetchUserProfile(user.id)

      } catch (dbError) {
        console.error('Database update error, using localStorage fallback:', dbError)

        // Fallback: Store in localStorage
        const fallbackProfile = {
          id: user.id,
          email: user.email,
          name: formData.name,
          phone: formData.phone,
          city: formData.city,
          role: formData.role,
          food_preferences: formData.food_preferences,
          avatar_url: avatarUrl,
          profile_completed: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        localStorage.setItem('bhookad_user_profile', JSON.stringify(fallbackProfile))
        console.log('✅ Profile saved to localStorage as fallback')
      }

      // Show success message
      setSuccess('Profile setup complete! Redirecting...')

      // Redirect based on role after short delay
      setTimeout(() => {
        console.log('🎯 Redirecting based on role:', formData.role)
        switch (formData.role) {
          case 'vendor':
            console.log('→ Going to vendor dashboard')
            navigate('/bite/vendor-dashboard')
            break
          case 'vlogger':
            console.log('→ Going to vlogger dashboard')
            navigate('/bite/vlogger-dashboard')
            break
          case 'homechef':
            console.log('→ Going to homechef dashboard')
            navigate('/bite/homechef-dashboard')
            break
          case 'user':
            console.log('→ Going to bite page (user role)')
            navigate('/bite')
            break
          default:
            console.log('→ Going to bite page (default)')
            navigate('/bite')
        }
      }, 500) // Reduced delay for faster redirect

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
        borderRadius: '24px',
        padding: '40px',
        maxWidth: '600px',
        width: '100%',
        boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ 
            fontSize: '2.2rem', 
            fontWeight: '800', 
            color: '#333',
            marginBottom: '10px'
          }}>
            Complete Your Profile 🎉
          </h1>
          <p style={{ color: '#666', fontSize: '1.1rem' }}>
            Tell us about yourself to get the best Bhookad experience
          </p>
        </div>

        {/* Messages */}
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
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div style={{
            background: '#dcfce7',
            border: '1px solid #bbf7d0',
            borderRadius: '12px',
            padding: '15px',
            marginBottom: '20px',
            color: '#166534',
            textAlign: 'center'
          }}>
            ✅ {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Avatar Upload */}
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: avatarPreview 
                  ? `url(${avatarPreview}) center / cover no-repeat` 
                  : '#f3f4f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden'
              }}>
                {!avatarPreview && <Camera size={32} color="#666" />}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    opacity: 0,
                    cursor: 'pointer'
                  }}
                />
              </div>
              {uploadingAvatar && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(0,0,0,0.5)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white'
                }}>
                  ⏳
                </div>
              )}
            </div>
            <p style={{ marginTop: '10px', fontSize: '0.9rem', color: '#666' }}>
              Click to upload profile picture (optional)
            </p>
          </div>

          {/* Name Field */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '8px',
              fontWeight: '600',
              color: '#333'
            }}>
              <User size={18} style={{ marginRight: '8px' }} />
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

          {/* Phone Field */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '8px',
              fontWeight: '600',
              color: '#333'
            }}>
              <Phone size={18} style={{ marginRight: '8px' }} />
              Phone Number *
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              required
              placeholder="+91 9876543210"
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

          {/* City Field */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '8px',
              fontWeight: '600',
              color: '#333'
            }}>
              <MapPin size={18} style={{ marginRight: '8px' }} />
              City/Locality *
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              required
              placeholder="e.g., Mumbai, Delhi, Bangalore"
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

          {/* Role Selection */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{
              display: 'block',
              marginBottom: '12px',
              fontWeight: '600',
              color: '#333'
            }}>
              I want to use Bhookad as: *
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {roleOptions.map((option) => (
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
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '4px' }}>
                      {option.label}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#666' }}>
                      {option.description}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Food Preferences */}
          <div style={{ marginBottom: '30px' }}>
            <label style={{
              display: 'block',
              marginBottom: '12px',
              fontWeight: '600',
              color: '#333'
            }}>
              Food Preferences (Optional)
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
              gap: '8px'
            }}>
              {foodPreferenceOptions.map((preference) => (
                <label
                  key={preference}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 12px',
                    border: `2px solid ${formData.food_preferences.includes(preference) ? '#FF6B35' : '#e5e7eb'}`,
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    transition: 'all 0.3s ease',
                    background: formData.food_preferences.includes(preference) ? '#FF6B3515' : 'white'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={formData.food_preferences.includes(preference)}
                    onChange={() => handleFoodPreferenceChange(preference)}
                    style={{ marginRight: '6px' }}
                  />
                  {preference}
                </label>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || uploadingAvatar}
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
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            {loading ? (
              <>⏳ Setting up your profile...</>
            ) : success ? (
              <>✅ Profile Complete!</>
            ) : (
              <>🚀 Complete Setup</>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ProfileSetup
