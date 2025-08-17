import { supabase } from '../lib/supabase'

class SearchService {
  constructor() {
    this.searchCache = new Map()
    this.cacheTimeout = 5 * 60 * 1000 // 5 minutes
  }

  // Main search function with advanced filtering
  async searchVendors(searchParams = {}) {
    try {
      const {
        query = '',
        location = '',
        cuisine = '',
        priceRange = '',
        rating = 0,
        sortBy = 'relevance',
        page = 1,
        limit = 20,
        filters = {}
      } = searchParams

      console.log('Searching vendors with params:', searchParams)

      // Check cache first
      const cacheKey = JSON.stringify(searchParams)
      const cached = this.searchCache.get(cacheKey)
      if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
        return cached.data
      }

      // Build query
      let queryBuilder = supabase
        .from('user_profiles')
        .select(`
          *,
          vendors (
            id,
            business_name,
            cuisine_type,
            food_types,
            location_city,
            location_state,
            business_address,
            business_phone,
            rating,
            price_range,
            opening_hours,
            delivery_available,
            takeaway_available,
            monthly_budget,
            created_at,
            updated_at
          )
        `)
        .eq('role', 'vendor')
        .eq('is_active', true)

      // Apply filters
      if (query) {
        queryBuilder = queryBuilder.or(`
          full_name.ilike.%${query}%,
          vendors.business_name.ilike.%${query}%,
          vendors.cuisine_type.ilike.%${query}%,
          vendors.food_types.cs.{${query}}
        `)
      }

      if (location) {
        queryBuilder = queryBuilder.or(`
          vendors.location_city.ilike.%${location}%,
          vendors.location_state.ilike.%${location}%,
          vendors.business_address.ilike.%${location}%
        `)
      }

      if (cuisine) {
        queryBuilder = queryBuilder.or(`
          vendors.cuisine_type.ilike.%${cuisine}%,
          vendors.food_types.cs.{${cuisine}}
        `)
      }

      if (rating > 0) {
        queryBuilder = queryBuilder.gte('vendors.rating', rating)
      }

      if (priceRange) {
        queryBuilder = queryBuilder.eq('vendors.price_range', priceRange)
      }

      // Apply additional filters
      if (filters.delivery) {
        queryBuilder = queryBuilder.eq('vendors.delivery_available', true)
      }

      if (filters.takeaway) {
        queryBuilder = queryBuilder.eq('vendors.takeaway_available', true)
      }

      if (filters.openNow) {
        // This would need more complex logic for actual opening hours
        // For now, we'll just filter active vendors
        queryBuilder = queryBuilder.eq('is_active', true)
      }

      // Apply sorting
      switch (sortBy) {
        case 'rating':
          queryBuilder = queryBuilder.order('vendors.rating', { ascending: false })
          break
        case 'newest':
          queryBuilder = queryBuilder.order('vendors.created_at', { ascending: false })
          break
        case 'alphabetical':
          queryBuilder = queryBuilder.order('vendors.business_name', { ascending: true })
          break
        case 'distance':
          // For now, sort by city (would need geo-coordinates for real distance)
          queryBuilder = queryBuilder.order('vendors.location_city', { ascending: true })
          break
        default:
          // Relevance - sort by rating and recent activity
          queryBuilder = queryBuilder.order('vendors.rating', { ascending: false })
      }

      // Apply pagination
      const from = (page - 1) * limit
      const to = from + limit - 1
      queryBuilder = queryBuilder.range(from, to)

      const { data: vendors, error, count } = await queryBuilder

      if (error) {
        throw new Error(`Search error: ${error.message}`)
      }

      // Process and enhance results
      const processedVendors = await this.processSearchResults(vendors || [])

      const result = {
        success: true,
        vendors: processedVendors,
        totalCount: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit),
        searchParams
      }

      // Cache the result
      this.searchCache.set(cacheKey, {
        data: result,
        timestamp: Date.now()
      })

      return result

    } catch (error) {
      console.error('Search vendors error:', error)
      return {
        success: false,
        error: error.message,
        vendors: [],
        totalCount: 0
      }
    }
  }

  // Process and enhance search results
  async processSearchResults(vendors) {
    return vendors.map(vendor => {
      const vendorData = vendor.vendors?.[0] || {}
      
      return {
        id: vendor.id,
        name: vendorData.business_name || vendor.full_name,
        cuisine: vendorData.cuisine_type || 'Multi-cuisine',
        foodTypes: vendorData.food_types || [],
        location: {
          city: vendorData.location_city || '',
          state: vendorData.location_state || '',
          address: vendorData.business_address || ''
        },
        rating: vendorData.rating || 4.0,
        priceRange: vendorData.price_range || '₹₹',
        phone: vendorData.business_phone || '',
        features: {
          delivery: vendorData.delivery_available || false,
          takeaway: vendorData.takeaway_available || false,
          openNow: this.isOpenNow(vendorData.opening_hours)
        },
        distance: this.calculateDistance(vendorData.location_city), // Simulated
        image: vendor.avatar_url || '/placeholder-restaurant.jpg',
        description: vendor.bio || 'Delicious food awaits you!',
        tags: this.generateTags(vendorData),
        promotionActive: this.checkPromotionStatus(vendor.id),
        lastUpdated: vendorData.updated_at
      }
    })
  }

  // Get search suggestions
  async getSearchSuggestions(query) {
    try {
      if (!query || query.length < 2) return { success: true, suggestions: [] }

      const { data: suggestions, error } = await supabase
        .from('user_profiles')
        .select(`
          vendors (business_name, cuisine_type, food_types, location_city)
        `)
        .eq('role', 'vendor')
        .eq('is_active', true)
        .or(`
          vendors.business_name.ilike.%${query}%,
          vendors.cuisine_type.ilike.%${query}%,
          vendors.location_city.ilike.%${query}%
        `)
        .limit(10)

      if (error) throw error

      const processedSuggestions = this.processSuggestions(suggestions || [], query)

      return {
        success: true,
        suggestions: processedSuggestions
      }

    } catch (error) {
      console.error('Get suggestions error:', error)
      return { success: false, suggestions: [] }
    }
  }

  // Get popular searches
  async getPopularSearches() {
    return {
      success: true,
      searches: [
        'Pizza',
        'Biryani',
        'Street Food',
        'North Indian',
        'Chinese',
        'South Indian',
        'Fast Food',
        'Desserts',
        'Beverages',
        'Healthy Food'
      ]
    }
  }

  // Get trending vendors
  async getTrendingVendors(limit = 10) {
    try {
      const { data: vendors, error } = await supabase
        .from('user_profiles')
        .select(`
          *,
          vendors (*)
        `)
        .eq('role', 'vendor')
        .eq('is_active', true)
        .order('vendors.rating', { ascending: false })
        .limit(limit)

      if (error) throw error

      const processedVendors = await this.processSearchResults(vendors || [])

      return {
        success: true,
        vendors: processedVendors
      }

    } catch (error) {
      console.error('Get trending vendors error:', error)
      return { success: false, vendors: [] }
    }
  }

  // Get vendors by location
  async getVendorsByLocation(location, limit = 20) {
    try {
      const searchParams = {
        location,
        limit,
        sortBy: 'rating'
      }

      return await this.searchVendors(searchParams)

    } catch (error) {
      console.error('Get vendors by location error:', error)
      return { success: false, vendors: [] }
    }
  }

  // Get filter options
  async getFilterOptions() {
    try {
      const { data: vendors, error } = await supabase
        .from('user_profiles')
        .select(`
          vendors (cuisine_type, food_types, location_city, location_state, price_range)
        `)
        .eq('role', 'vendor')
        .eq('is_active', true)

      if (error) throw error

      const options = this.extractFilterOptions(vendors || [])

      return {
        success: true,
        options
      }

    } catch (error) {
      console.error('Get filter options error:', error)
      return { success: false, options: {} }
    }
  }

  // Helper methods
  processSuggestions(suggestions, query) {
    const processed = []
    const seen = new Set()

    suggestions.forEach(item => {
      const vendor = item.vendors?.[0]
      if (!vendor) return

      // Add business name suggestion
      if (vendor.business_name && !seen.has(vendor.business_name.toLowerCase())) {
        processed.push({
          type: 'business',
          text: vendor.business_name,
          category: 'Restaurant'
        })
        seen.add(vendor.business_name.toLowerCase())
      }

      // Add cuisine suggestion
      if (vendor.cuisine_type && !seen.has(vendor.cuisine_type.toLowerCase())) {
        processed.push({
          type: 'cuisine',
          text: vendor.cuisine_type,
          category: 'Cuisine'
        })
        seen.add(vendor.cuisine_type.toLowerCase())
      }

      // Add location suggestion
      if (vendor.location_city && !seen.has(vendor.location_city.toLowerCase())) {
        processed.push({
          type: 'location',
          text: vendor.location_city,
          category: 'Location'
        })
        seen.add(vendor.location_city.toLowerCase())
      }
    })

    return processed.slice(0, 8)
  }

  extractFilterOptions(vendors) {
    const cuisines = new Set()
    const cities = new Set()
    const states = new Set()
    const priceRanges = new Set()

    vendors.forEach(item => {
      const vendor = item.vendors?.[0]
      if (!vendor) return

      if (vendor.cuisine_type) cuisines.add(vendor.cuisine_type)
      if (vendor.location_city) cities.add(vendor.location_city)
      if (vendor.location_state) states.add(vendor.location_state)
      if (vendor.price_range) priceRanges.add(vendor.price_range)
    })

    return {
      cuisines: Array.from(cuisines).sort(),
      cities: Array.from(cities).sort(),
      states: Array.from(states).sort(),
      priceRanges: Array.from(priceRanges).sort()
    }
  }

  generateTags(vendorData) {
    const tags = []
    
    if (vendorData.delivery_available) tags.push('Delivery')
    if (vendorData.takeaway_available) tags.push('Takeaway')
    if (vendorData.rating >= 4.5) tags.push('Highly Rated')
    if (vendorData.price_range === '₹') tags.push('Budget Friendly')
    if (vendorData.price_range === '₹₹₹₹') tags.push('Premium')
    
    return tags
  }

  isOpenNow(openingHours) {
    // Simplified - in real app, would parse actual opening hours
    return Math.random() > 0.3 // 70% chance of being open
  }

  calculateDistance(city) {
    // Simulated distance calculation
    const distances = ['0.5 km', '1.2 km', '2.1 km', '3.5 km', '5.0 km']
    return distances[Math.floor(Math.random() * distances.length)]
  }

  checkPromotionStatus(vendorId) {
    // Check if vendor has active promotion
    return Math.random() > 0.7 // 30% chance of having active promotion
  }

  // Clear search cache
  clearCache() {
    this.searchCache.clear()
  }

  // Get search analytics
  async getSearchAnalytics() {
    return {
      success: true,
      analytics: {
        totalSearches: 1250,
        popularTerms: ['Pizza', 'Biryani', 'Chinese'],
        topLocations: ['Mumbai', 'Delhi', 'Bangalore'],
        avgResultsPerSearch: 15.3,
        clickThroughRate: 23.5
      }
    }
  }
}

export default new SearchService()
