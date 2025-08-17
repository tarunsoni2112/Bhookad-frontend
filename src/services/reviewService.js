import { supabase } from '../lib/supabase'

class ReviewService {
  constructor() {
    this.maxPhotos = 5
    this.maxFileSize = 5 * 1024 * 1024 // 5MB
    this.allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  }

  // Create a new review
  async createReview(reviewData) {
    try {
      console.log('Creating review:', reviewData)

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Validate review data
      this.validateReviewData(reviewData)

      // Upload photos if provided
      let photoUrls = []
      if (reviewData.photos && reviewData.photos.length > 0) {
        photoUrls = await this.uploadReviewPhotos(reviewData.photos, user.id)
      }

      // Create review record
      const { data: review, error } = await supabase
        .from('reviews')
        .insert([{
          user_id: user.id,
          vendor_id: reviewData.vendorId,
          rating: reviewData.rating,
          review_text: reviewData.reviewText,
          photos: photoUrls,
          visit_date: reviewData.visitDate || new Date().toISOString().split('T')[0],
          is_verified: false,
          helpful_count: 0
        }])
        .select(`
          *,
          users!reviews_user_id_fkey(name, email)
        `)
        .single()

      if (error) {
        throw new Error(`Failed to create review: ${error.message}`)
      }

      // Update vendor rating
      await this.updateVendorRating(reviewData.vendorId)

      console.log('Review created successfully:', review)
      return { success: true, review }

    } catch (error) {
      console.error('Create review error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get reviews for a vendor
  async getVendorReviews(vendorId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = 'newest',
        rating = null
      } = options

      let query = supabase
        .from('reviews')
        .select(`
          *,
          users!reviews_user_id_fkey(name, email)
        `)
        .eq('vendor_id', vendorId)

      // Apply rating filter
      if (rating) {
        query = query.eq('rating', rating)
      }

      // Apply sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false })
          break
        case 'oldest':
          query = query.order('created_at', { ascending: true })
          break
        case 'highest_rating':
          query = query.order('rating', { ascending: false })
          break
        case 'lowest_rating':
          query = query.order('rating', { ascending: true })
          break
        case 'most_helpful':
          query = query.order('helpful_count', { ascending: false })
          break
        default:
          query = query.order('created_at', { ascending: false })
      }

      // Apply pagination
      const from = (page - 1) * limit
      const to = from + limit - 1
      query = query.range(from, to)

      const { data: reviews, error, count } = await query

      if (error) {
        throw new Error(`Failed to fetch reviews: ${error.message}`)
      }

      return {
        success: true,
        reviews: reviews || [],
        totalCount: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit)
      }

    } catch (error) {
      console.error('Get vendor reviews error:', error)
      return { success: false, error: error.message, reviews: [] }
    }
  }

  // Get user's reviews
  async getUserReviews(userId = null) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const targetUserId = userId || user?.id

      if (!targetUserId) {
        throw new Error('User not authenticated')
      }

      const { data: reviews, error } = await supabase
        .from('reviews')
        .select(`
          *,
          vendors!reviews_vendor_id_fkey(business_name, location_city)
        `)
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false })

      if (error) {
        throw new Error(`Failed to fetch user reviews: ${error.message}`)
      }

      return { success: true, reviews: reviews || [] }

    } catch (error) {
      console.error('Get user reviews error:', error)
      return { success: false, error: error.message, reviews: [] }
    }
  }

  // Update review
  async updateReview(reviewId, updateData) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Validate update data
      if (updateData.rating) {
        this.validateRating(updateData.rating)
      }

      const { data: review, error } = await supabase
        .from('reviews')
        .update({
          ...updateData,
          updated_at: new Date().toISOString()
        })
        .eq('id', reviewId)
        .eq('user_id', user.id) // Ensure user can only update their own reviews
        .select()
        .single()

      if (error) {
        throw new Error(`Failed to update review: ${error.message}`)
      }

      // Update vendor rating if rating changed
      if (updateData.rating) {
        await this.updateVendorRating(review.vendor_id)
      }

      return { success: true, review }

    } catch (error) {
      console.error('Update review error:', error)
      return { success: false, error: error.message }
    }
  }

  // Delete review
  async deleteReview(reviewId) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Get review to update vendor rating later
      const { data: review } = await supabase
        .from('reviews')
        .select('vendor_id')
        .eq('id', reviewId)
        .eq('user_id', user.id)
        .single()

      if (!review) {
        throw new Error('Review not found or unauthorized')
      }

      const { error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', reviewId)
        .eq('user_id', user.id)

      if (error) {
        throw new Error(`Failed to delete review: ${error.message}`)
      }

      // Update vendor rating
      await this.updateVendorRating(review.vendor_id)

      return { success: true }

    } catch (error) {
      console.error('Delete review error:', error)
      return { success: false, error: error.message }
    }
  }

  // Mark review as helpful
  async markReviewHelpful(reviewId) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data: review, error } = await supabase
        .from('reviews')
        .update({
          helpful_count: supabase.sql`helpful_count + 1`
        })
        .eq('id', reviewId)
        .select()
        .single()

      if (error) {
        throw new Error(`Failed to mark review as helpful: ${error.message}`)
      }

      return { success: true, review }

    } catch (error) {
      console.error('Mark helpful error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get review statistics for a vendor
  async getVendorReviewStats(vendorId) {
    try {
      const { data: stats, error } = await supabase
        .from('reviews')
        .select('rating')
        .eq('vendor_id', vendorId)

      if (error) {
        throw new Error(`Failed to fetch review stats: ${error.message}`)
      }

      const totalReviews = stats.length
      const averageRating = totalReviews > 0 
        ? stats.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
        : 0

      const ratingDistribution = {
        5: stats.filter(r => r.rating === 5).length,
        4: stats.filter(r => r.rating === 4).length,
        3: stats.filter(r => r.rating === 3).length,
        2: stats.filter(r => r.rating === 2).length,
        1: stats.filter(r => r.rating === 1).length
      }

      return {
        success: true,
        stats: {
          totalReviews,
          averageRating: Math.round(averageRating * 10) / 10,
          ratingDistribution
        }
      }

    } catch (error) {
      console.error('Get review stats error:', error)
      return { success: false, error: error.message }
    }
  }

  // Upload review photos
  async uploadReviewPhotos(photos, userId) {
    try {
      const uploadPromises = photos.map(async (photo, index) => {
        // Validate file
        if (!this.allowedTypes.includes(photo.type)) {
          throw new Error(`Invalid file type: ${photo.type}`)
        }

        if (photo.size > this.maxFileSize) {
          throw new Error(`File too large: ${photo.name}`)
        }

        // Generate unique filename
        const fileExt = photo.name.split('.').pop()
        const fileName = `${userId}_${Date.now()}_${index}.${fileExt}`
        const filePath = `reviews/${fileName}`

        // Upload to Supabase Storage
        const { data, error } = await supabase.storage
          .from('media')
          .upload(filePath, photo)

        if (error) {
          throw new Error(`Failed to upload ${photo.name}: ${error.message}`)
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('media')
          .getPublicUrl(filePath)

        return publicUrl
      })

      const photoUrls = await Promise.all(uploadPromises)
      return photoUrls

    } catch (error) {
      console.error('Upload photos error:', error)
      throw error
    }
  }

  // Update vendor's average rating
  async updateVendorRating(vendorId) {
    try {
      const statsResult = await this.getVendorReviewStats(vendorId)
      
      if (statsResult.success) {
        const { averageRating, totalReviews } = statsResult.stats

        await supabase
          .from('vendors')
          .update({
            rating: averageRating,
            review_count: totalReviews,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', vendorId)
      }

    } catch (error) {
      console.error('Update vendor rating error:', error)
    }
  }

  // Validation methods
  validateReviewData(reviewData) {
    if (!reviewData.vendorId) {
      throw new Error('Vendor ID is required')
    }

    if (!reviewData.rating) {
      throw new Error('Rating is required')
    }

    this.validateRating(reviewData.rating)

    if (reviewData.reviewText && reviewData.reviewText.length > 1000) {
      throw new Error('Review text too long (max 1000 characters)')
    }

    if (reviewData.photos && reviewData.photos.length > this.maxPhotos) {
      throw new Error(`Too many photos (max ${this.maxPhotos})`)
    }
  }

  validateRating(rating) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error('Rating must be an integer between 1 and 5')
    }
  }

  // Get recent reviews (for homepage/trending)
  async getRecentReviews(limit = 10) {
    try {
      const { data: reviews, error } = await supabase
        .from('reviews')
        .select(`
          *,
          users!reviews_user_id_fkey(name),
          vendors!reviews_vendor_id_fkey(business_name, location_city)
        `)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) {
        throw new Error(`Failed to fetch recent reviews: ${error.message}`)
      }

      return { success: true, reviews: reviews || [] }

    } catch (error) {
      console.error('Get recent reviews error:', error)
      return { success: false, error: error.message, reviews: [] }
    }
  }
}

export default new ReviewService()
