// Setup script to add test vendors with location data
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://xktprpguxerqyqtjgfyw.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhrdHBycGd1eGVycXlxdGpnZnl3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE2MjgyNjYsImV4cCI6MjA2NzIwNDI2Nn0.GERTOrFJYzOpB80QtZXrxfRPLlKKIz7deWfFOVVtN2c'

const supabase = createClient(supabaseUrl, supabaseKey)

const testVendors = [
  {
    email: 'delhi.chaat@example.com',
    name: 'Delhi Chaat Corner',
    role: 'vendor',
    bio: 'Best chaat in Delhi! Serving authentic flavors since 1995 🥘',
    phone: '+91-9876543211',
    address: 'Connaught Place, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    latitude: 28.6304,
    longitude: 77.2177,
    profile_completed: true,
    is_location_verified: true
  },
  {
    email: 'mumbai.street@example.com',
    name: 'Mumbai Street Foods',
    role: 'vendor',
    bio: 'Mumbai style street food in Delhi! Vada Pav, Pav Bhaji & more 🍞',
    phone: '+91-9876543212',
    address: 'Karol Bagh, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    latitude: 28.6519,
    longitude: 77.1909,
    profile_completed: true,
    is_location_verified: true
  },
  {
    email: 'punjabi.dhaba@example.com',
    name: 'Punjabi Dhaba Express',
    role: 'vendor',
    bio: 'Authentic Punjabi food with home-style cooking 🏠',
    phone: '+91-9876543213',
    address: 'Laxmi Nagar, Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    latitude: 28.6692,
    longitude: 77.4538,
    profile_completed: true,
    is_location_verified: true
  },
  {
    email: 'south.indian@example.com',
    name: 'South Indian Express',
    role: 'vendor',
    bio: 'Authentic South Indian breakfast and meals 🥥',
    phone: '+91-9876543214',
    address: 'Mayur Vihar, Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    latitude: 28.5706,
    longitude: 77.3272,
    profile_completed: true,
    is_location_verified: true
  },
  {
    email: 'rajasthani.thali@example.com',
    name: 'Rajasthani Thali House',
    role: 'vendor',
    bio: 'Traditional Rajasthani thali with authentic dal baati churma 🍛',
    phone: '+91-9876543215',
    address: 'Chandni Chowk, Old Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    latitude: 28.6506,
    longitude: 77.2334,
    profile_completed: true,
    is_location_verified: true
  },
  {
    email: 'bengali.sweets@example.com',
    name: 'Bengali Sweet Corner',
    role: 'vendor',
    bio: 'Authentic Bengali sweets and fish curry 🐟',
    phone: '+91-9876543216',
    address: 'CR Park, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    latitude: 28.5245,
    longitude: 77.2479,
    profile_completed: true,
    is_location_verified: true
  }
]

async function setupLocationVendors() {
  console.log('🚀 Setting up location-enabled vendors...')

  try {
    // Insert test vendors
    const { data, error } = await supabase
      .from('users')
      .upsert(testVendors, { 
        onConflict: 'email',
        ignoreDuplicates: false 
      })

    if (error) {
      console.error('❌ Error inserting vendors:', error)
      return
    }

    console.log('✅ Successfully added location vendors!')
    console.log(`📍 Added ${testVendors.length} vendors with location data`)
    
    // Verify the data
    const { data: vendors, error: fetchError } = await supabase
      .from('users')
      .select('name, address, latitude, longitude')
      .eq('role', 'vendor')
      .not('latitude', 'is', null)

    if (!fetchError && vendors) {
      console.log('\n📋 Vendors with location data:')
      vendors.forEach((vendor, index) => {
        console.log(`${index + 1}. ${vendor.name} - ${vendor.address} (${vendor.latitude}, ${vendor.longitude})`)
      })
    }

  } catch (error) {
    console.error('❌ Setup failed:', error)
  }
}

setupLocationVendors()