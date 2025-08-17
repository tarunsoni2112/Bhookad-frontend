// Location Service for Bhookad - Free Implementation
import { supabase } from '../lib/supabase'

class LocationService {
  constructor() {
    this.currentLocation = null
    this.watchId = null
    this.isWatching = false
  }

  // Get user's current location using browser API (Free)
  async getCurrentLocation(options = {}) {
    const defaultOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000 // 5 minutes cache
    }

    const finalOptions = { ...defaultOptions, ...options }

    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date(position.timestamp)
          }
          
          this.currentLocation = location
          console.log('📍 Current location:', location)
          resolve(location)
        },
        (error) => {
          console.error('❌ Location error:', error)
          reject(this.handleLocationError(error))
        },
        finalOptions
      )
    })
  }

  // Reverse geocoding using free Nominatim API
  async reverseGeocode(latitude, longitude) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'Bhookad-App/1.0'
          }
        }
      )

      if (!response.ok) {
        throw new Error('Geocoding failed')
      }

      const data = await response.json()
      
      return {
        address: data.display_name,
        city: data.address?.city || data.address?.town || data.address?.village,
        state: data.address?.state,
        country: data.address?.country,
        pincode: data.address?.postcode,
        neighborhood: data.address?.neighbourhood || data.address?.suburb,
        road: data.address?.road,
        houseNumber: data.address?.house_number,
        raw: data
      }
    } catch (error) {
      console.error('❌ Reverse geocoding error:', error)
      throw error
    }
  }

  // Handle location errors
  handleLocationError(error) {
    const errorMessages = {
      1: 'Location access denied by user',
      2: 'Location information unavailable',
      3: 'Location request timeout'
    }

    return {
      code: error.code,
      message: errorMessages[error.code] || 'Unknown location error',
      originalError: error
    }
  }

  // Calculate distance between two points (Haversine formula)
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371 // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1)
    const dLon = this.toRadians(lon2 - lon1)
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2)
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    const distance = R * c
    
    return Math.round(distance * 100) / 100 // Round to 2 decimal places
  }

  toRadians(degrees) {
    return degrees * (Math.PI/180)
  }

  // Find nearby vendors from database with fallback to mock data
  async findNearbyVendors(latitude, longitude, radiusKm = 5) {
    try {
      // Try to fetch from database first
      const { data: vendors, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'vendor')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null)

      let vendorsToProcess = []

      if (error || !vendors || vendors.length === 0) {
        console.log('📍 No vendors in database, using mock data')
        // Fallback to mock data
        vendorsToProcess = [
          {
            id: '1',
            name: 'Delhi Chaat Corner',
            role: 'vendor',
            address: 'Connaught Place, New Delhi',
            city: 'New Delhi',
            latitude: 28.6304,
            longitude: 77.2177,
            phone: '+91-9876543211',
            bio: 'Best chaat in Delhi! Serving authentic flavors since 1995 🥘',
            avatar_url: null,
            is_location_verified: true
          },
          {
            id: '2',
            name: 'Mumbai Street Foods',
            role: 'vendor',
            address: 'Karol Bagh, New Delhi',
            city: 'New Delhi',
            latitude: 28.6519,
            longitude: 77.1909,
            phone: '+91-9876543212',
            bio: 'Mumbai style street food in Delhi! Vada Pav, Pav Bhaji & more 🍞',
            avatar_url: null,
            is_location_verified: true
          },
          {
            id: '3',
            name: 'Punjabi Dhaba Express',
            role: 'vendor',
            address: 'Laxmi Nagar, Delhi',
            city: 'New Delhi',
            latitude: 28.6692,
            longitude: 77.4538,
            phone: '+91-9876543213',
            bio: 'Authentic Punjabi food with home-style cooking 🏠',
            avatar_url: null,
            is_location_verified: true
          },
          {
            id: '4',
            name: 'South Indian Express',
            role: 'vendor',
            address: 'Mayur Vihar, Delhi',
            city: 'New Delhi',
            latitude: 28.5706,
            longitude: 77.3272,
            phone: '+91-9876543214',
            bio: 'Authentic South Indian breakfast and meals 🥥',
            avatar_url: null,
            is_location_verified: true
          }
        ]
      } else {
        console.log(`📍 Found ${vendors.length} vendors in database`)
        vendorsToProcess = vendors
      }

      // Calculate distances and filter by radius
      const vendorsWithDistance = vendorsToProcess.map(vendor => {
        const distance = this.calculateDistance(
          latitude, longitude,
          vendor.latitude, vendor.longitude
        )
        return {
          ...vendor,
          distance_km: distance
        }
      }).filter(vendor => vendor.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km)

      console.log(`📍 Found ${vendorsWithDistance.length} nearby vendors within ${radiusKm}km`)
      return vendorsWithDistance

    } catch (error) {
      console.error('❌ Database error, using mock data:', error)
      
      // Fallback to mock data on error
      const mockVendors = [
        {
          id: '1',
          name: 'Delhi Chaat Corner',
          role: 'vendor',
          address: 'Connaught Place, New Delhi',
          city: 'New Delhi',
          latitude: 28.6304,
          longitude: 77.2177,
          phone: '+91-9876543211',
          bio: 'Best chaat in Delhi! Serving authentic flavors since 1995 🥘',
          avatar_url: null,
          is_location_verified: true
        },
        {
          id: '2',
          name: 'Mumbai Street Foods',
          role: 'vendor',
          address: 'Karol Bagh, New Delhi',
          city: 'New Delhi',
          latitude: 28.6519,
          longitude: 77.1909,
          phone: '+91-9876543212',
          bio: 'Mumbai style street food in Delhi! Vada Pav, Pav Bhaji & more 🍞',
          avatar_url: null,
          is_location_verified: true
        }
      ]

      const vendorsWithDistance = mockVendors.map(vendor => {
        const distance = this.calculateDistance(
          latitude, longitude,
          vendor.latitude, vendor.longitude
        )
        return {
          ...vendor,
          distance_km: distance
        }
      }).filter(vendor => vendor.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km)

      return vendorsWithDistance
    }
  }

  // Save user location to database
  async saveUserLocation(userId, location, addressInfo) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update({
          latitude: location.latitude,
          longitude: location.longitude,
          address: addressInfo.address,
          city: addressInfo.city,
          state: addressInfo.state,
          country: addressInfo.country,
          pincode: addressInfo.pincode,
          location_updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      if (error) {
        console.error('❌ Failed to save location:', error)
        return false
      }

      console.log('✅ Location saved to database')
      return true
    } catch (error) {
      console.error('❌ Location save error:', error)
      return false
    }
  }

  // Check if location permission is granted
  async checkLocationPermission() {
    if (!navigator.permissions) {
      return 'unsupported'
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' })
      return permission.state // 'granted', 'denied', or 'prompt'
    } catch (error) {
      console.error('❌ Permission check error:', error)
      return 'error'
    }
  }
}

// Export singleton instance
const locationService = new LocationService()
export default locationService