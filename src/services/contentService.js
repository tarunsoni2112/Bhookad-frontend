import { supabase } from '../lib/supabase'

class ContentService {
  constructor() {
    this.allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg']
    this.allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp']
    this.maxFileSize = 100 * 1024 * 1024 // 100MB for videos
    this.maxImageSize = 10 * 1024 * 1024 // 10MB for images
  }

  // Create new vlogger post
  async createPost(postData) {
    try {
      console.log('Creating vlogger post:', postData)

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Validate post data
      this.validatePostData(postData)

      // Upload media files if provided
      let contentUrl = postData.contentUrl
      let screenshotUrl = postData.screenshotUrl

      if (postData.contentFile) {
        contentUrl = await this.uploadContentFile(postData.contentFile, user.id)
      }

      if (postData.screenshotFile) {
        screenshotUrl = await this.uploadScreenshot(postData.screenshotFile, user.id)
      }

      // Create post record
      const { data: post, error } = await supabase
        .from('vlogger_posts')
        .insert([{
          vlogger_id: user.id,
          vendor_id: postData.vendorId,
          title: postData.title,
          description: postData.description,
          content_url: contentUrl,
          screenshot_url: screenshotUrl,
          post_type: postData.postType || 'review',
          status: 'pending',
          engagement_metrics: {
            views: 0,
            likes: 0,
            comments: 0,
            shares: 0
          },
          earnings: 0
        }])
        .select(`
          *,
          vendors!vlogger_posts_vendor_id_fkey(business_name, location_city)
        `)
        .single()

      if (error) {
        throw new Error(`Failed to create post: ${error.message}`)
      }

      // Create notification for admin
      await this.createAdminNotification(post)

      console.log('Post created successfully:', post)
      return { success: true, post }

    } catch (error) {
      console.error('Create post error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get vlogger's posts
  async getVloggerPosts(vloggerId = null, options = {}) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const targetVloggerId = vloggerId || user?.id

      if (!targetVloggerId) {
        throw new Error('User not authenticated')
      }

      const {
        page = 1,
        limit = 10,
        status = null,
        postType = null
      } = options

      let query = supabase
        .from('vlogger_posts')
        .select(`
          *,
          vendors!vlogger_posts_vendor_id_fkey(business_name, location_city, business_address)
        `)
        .eq('vlogger_id', targetVloggerId)

      // Apply filters
      if (status) {
        query = query.eq('status', status)
      }

      if (postType) {
        query = query.eq('post_type', postType)
      }

      // Apply sorting and pagination
      query = query
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      const { data: posts, error, count } = await query

      if (error) {
        throw new Error(`Failed to fetch posts: ${error.message}`)
      }

      return {
        success: true,
        posts: posts || [],
        totalCount: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit)
      }

    } catch (error) {
      console.error('Get vlogger posts error:', error)
      return { success: false, error: error.message, posts: [] }
    }
  }

  // Get posts for admin review
  async getPostsForReview(options = {}) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Check if user is admin
      const { data: userProfile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (userProfile?.role !== 'admin') {
        throw new Error('Unauthorized: Admin access required')
      }

      const {
        page = 1,
        limit = 20,
        status = 'pending'
      } = options

      const { data: posts, error, count } = await supabase
        .from('vlogger_posts')
        .select(`
          *,
          users!vlogger_posts_vlogger_id_fkey(name, email),
          vendors!vlogger_posts_vendor_id_fkey(business_name, location_city)
        `)
        .eq('status', status)
        .order('created_at', { ascending: true }) // Oldest first for review
        .range((page - 1) * limit, page * limit - 1)

      if (error) {
        throw new Error(`Failed to fetch posts for review: ${error.message}`)
      }

      return {
        success: true,
        posts: posts || [],
        totalCount: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit)
      }

    } catch (error) {
      console.error('Get posts for review error:', error)
      return { success: false, error: error.message, posts: [] }
    }
  }

  // Update post status (admin action)
  async updatePostStatus(postId, status, adminNotes = '') {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Check if user is admin
      const { data: userProfile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (userProfile?.role !== 'admin') {
        throw new Error('Unauthorized: Admin access required')
      }

      const { data: post, error } = await supabase
        .from('vlogger_posts')
        .update({
          status,
          admin_notes: adminNotes,
          updated_at: new Date().toISOString()
        })
        .eq('id', postId)
        .select(`
          *,
          users!vlogger_posts_vlogger_id_fkey(name, email)
        `)
        .single()

      if (error) {
        throw new Error(`Failed to update post status: ${error.message}`)
      }

      // Create notification for vlogger
      await this.createVloggerNotification(post, status)

      // If approved, calculate earnings
      if (status === 'approved') {
        await this.calculatePostEarnings(post)
      }

      return { success: true, post }

    } catch (error) {
      console.error('Update post status error:', error)
      return { success: false, error: error.message }
    }
  }

  // Update post
  async updatePost(postId, updateData) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Validate update data
      if (updateData.title || updateData.description) {
        this.validatePostData(updateData)
      }

      const { data: post, error } = await supabase
        .from('vlogger_posts')
        .update({
          ...updateData,
          updated_at: new Date().toISOString()
        })
        .eq('id', postId)
        .eq('vlogger_id', user.id) // Ensure user can only update their own posts
        .select()
        .single()

      if (error) {
        throw new Error(`Failed to update post: ${error.message}`)
      }

      return { success: true, post }

    } catch (error) {
      console.error('Update post error:', error)
      return { success: false, error: error.message }
    }
  }

  // Delete post
  async deletePost(postId) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { error } = await supabase
        .from('vlogger_posts')
        .delete()
        .eq('id', postId)
        .eq('vlogger_id', user.id)

      if (error) {
        throw new Error(`Failed to delete post: ${error.message}`)
      }

      return { success: true }

    } catch (error) {
      console.error('Delete post error:', error)
      return { success: false, error: error.message }
    }
  }

  // Upload content file (video/image)
  async uploadContentFile(file, userId) {
    try {
      // Validate file
      const isVideo = this.allowedVideoTypes.includes(file.type)
      const isImage = this.allowedImageTypes.includes(file.type)

      if (!isVideo && !isImage) {
        throw new Error(`Invalid file type: ${file.type}`)
      }

      const maxSize = isVideo ? this.maxFileSize : this.maxImageSize
      if (file.size > maxSize) {
        throw new Error(`File too large: ${file.name}`)
      }

      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${userId}_${Date.now()}.${fileExt}`
      const filePath = `content/${fileName}`

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('media')
        .upload(filePath, file)

      if (error) {
        throw new Error(`Failed to upload content: ${error.message}`)
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('media')
        .getPublicUrl(filePath)

      return publicUrl

    } catch (error) {
      console.error('Upload content file error:', error)
      throw error
    }
  }

  // Upload screenshot
  async uploadScreenshot(file, userId) {
    try {
      if (!this.allowedImageTypes.includes(file.type)) {
        throw new Error(`Invalid screenshot type: ${file.type}`)
      }

      if (file.size > this.maxImageSize) {
        throw new Error(`Screenshot too large: ${file.name}`)
      }

      const fileExt = file.name.split('.').pop()
      const fileName = `screenshot_${userId}_${Date.now()}.${fileExt}`
      const filePath = `screenshots/${fileName}`

      const { data, error } = await supabase.storage
        .from('media')
        .upload(filePath, file)

      if (error) {
        throw new Error(`Failed to upload screenshot: ${error.message}`)
      }

      const { data: { publicUrl } } = supabase.storage
        .from('media')
        .getPublicUrl(filePath)

      return publicUrl

    } catch (error) {
      console.error('Upload screenshot error:', error)
      throw error
    }
  }

  // Create admin notification
  async createAdminNotification(post) {
    try {
      // Get all admin users
      const { data: admins } = await supabase
        .from('users')
        .select('id')
        .eq('role', 'admin')

      if (admins && admins.length > 0) {
        const notifications = admins.map(admin => ({
          user_id: admin.id,
          title: 'New Content for Review',
          message: `New ${post.post_type} post "${post.title}" submitted by vlogger for review`,
          type: 'content_review',
          action_url: `/admin/content-review/${post.id}`,
          metadata: {
            post_id: post.id,
            vlogger_id: post.vlogger_id,
            post_type: post.post_type
          }
        }))

        await supabase
          .from('notifications')
          .insert(notifications)
      }
    } catch (error) {
      console.error('Create admin notification error:', error)
    }
  }

  // Create vlogger notification
  async createVloggerNotification(post, status) {
    try {
      let title, message
      
      switch (status) {
        case 'approved':
          title = 'Content Approved! 🎉'
          message = `Your ${post.post_type} "${post.title}" has been approved and is now live!`
          break
        case 'rejected':
          title = 'Content Needs Revision'
          message = `Your ${post.post_type} "${post.title}" needs some changes. Check admin notes for details.`
          break
        default:
          return
      }

      await supabase
        .from('notifications')
        .insert([{
          user_id: post.vlogger_id,
          title,
          message,
          type: 'content_status',
          action_url: `/vlogger/content/${post.id}`,
          metadata: {
            post_id: post.id,
            status,
            admin_notes: post.admin_notes
          }
        }])
    } catch (error) {
      console.error('Create vlogger notification error:', error)
    }
  }

  // Calculate post earnings
  async calculatePostEarnings(post) {
    try {
      // Simple earnings calculation based on post type
      let baseEarning = 0
      
      switch (post.post_type) {
        case 'review':
          baseEarning = 500 // ₹500 for review
          break
        case 'promotion':
          baseEarning = 1000 // ₹1000 for promotion
          break
        case 'collaboration':
          baseEarning = 1500 // ₹1500 for collaboration
          break
        default:
          baseEarning = 300
      }

      await supabase
        .from('vlogger_posts')
        .update({ earnings: baseEarning })
        .eq('id', post.id)

    } catch (error) {
      console.error('Calculate earnings error:', error)
    }
  }

  // Validation methods
  validatePostData(postData) {
    if (!postData.title || postData.title.trim().length < 5) {
      throw new Error('Title must be at least 5 characters long')
    }

    if (postData.title.length > 255) {
      throw new Error('Title too long (max 255 characters)')
    }

    if (postData.description && postData.description.length > 2000) {
      throw new Error('Description too long (max 2000 characters)')
    }

    if (!postData.vendorId) {
      throw new Error('Vendor selection is required')
    }
  }

  // Get content analytics
  async getContentAnalytics() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data: posts } = await supabase
        .from('vlogger_posts')
        .select('status, post_type, earnings, engagement_metrics')
        .eq('vlogger_id', user.id)

      const analytics = {
        totalPosts: posts?.length || 0,
        approvedPosts: posts?.filter(p => p.status === 'approved').length || 0,
        pendingPosts: posts?.filter(p => p.status === 'pending').length || 0,
        rejectedPosts: posts?.filter(p => p.status === 'rejected').length || 0,
        totalEarnings: posts?.reduce((sum, p) => sum + (p.earnings || 0), 0) || 0,
        avgEngagement: this.calculateAvgEngagement(posts || [])
      }

      return { success: true, analytics }

    } catch (error) {
      console.error('Get content analytics error:', error)
      return { success: false, error: error.message }
    }
  }

  calculateAvgEngagement(posts) {
    if (posts.length === 0) return 0
    
    const totalEngagement = posts.reduce((sum, post) => {
      const metrics = post.engagement_metrics || {}
      return sum + (metrics.likes || 0) + (metrics.comments || 0) + (metrics.shares || 0)
    }, 0)

    return Math.round(totalEngagement / posts.length)
  }
}

export default new ContentService()
