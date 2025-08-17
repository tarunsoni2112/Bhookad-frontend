import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const usePosts = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchPosts = async () => {
    try {
      setLoading(true)
      setError('')

      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), 5000)
      )

      // Fetch posts with user data
      const fetchPromise = supabase
        .from('posts')
        .select(`
          *,
          users (
            id,
            name,
            avatar_url,
            role
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(20)

      const { data, error } = await Promise.race([fetchPromise, timeoutPromise])

      if (error) {
        console.error('Error fetching posts:', error)
        // Use mock data as fallback
        setPosts(getMockPosts())
        setError('')
        return
      }

      console.log('Fetched posts:', data)
      setPosts(data || getMockPosts())
    } catch (err) {
      console.error('Error fetching posts:', err)
      // Use mock data as fallback
      setPosts(getMockPosts())
      setError('')
    } finally {
      setLoading(false)
    }
  }

  const getMockPosts = () => [
    {
      id: 1,
      content: "Fresh Chole Bhature served hot! 🔥 Best in the city with authentic Punjabi taste. Made with love and traditional spices that have been passed down through generations.",
      image_url: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500",
      likes_count: 45,
      comments_count: 12,
      views_count: 234,
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      location: "CP, Delhi",
      food_tags: ["punjabi", "street-food", "spicy"],
      is_active: true,
      users: {
        id: "mock-1",
        name: "Rajesh Kumar",
        avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
        role: "vendor"
      }
    },
    {
      id: 2,
      content: "Special Masala Dosa with coconut chutney and sambar. Made fresh every morning with authentic South Indian recipe! 🥥 Perfect crispy texture with flavorful potato filling.",
      image_url: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=500",
      likes_count: 67,
      comments_count: 23,
      views_count: 456,
      created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      location: "Karol Bagh, Delhi",
      food_tags: ["south-indian", "dosa", "healthy"],
      is_active: true,
      users: {
        id: "mock-2",
        name: "Priya Sharma",
        avatar_url: "https://images.unsplash.com/photo-1494790108755-2616c9c0e8e0?w=100",
        role: "vendor"
      }
    },
    {
      id: 3,
      content: "Butter Chicken with fresh naan bread. Secret family recipe passed down through generations. Rich, creamy, and absolutely delicious! 🍗 Must try for all chicken lovers.",
      image_url: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=500",
      likes_count: 89,
      comments_count: 34,
      views_count: 678,
      created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      location: "Lajpat Nagar, Delhi",
      food_tags: ["north-indian", "chicken", "creamy"],
      is_active: true,
      users: {
        id: "mock-3",
        name: "Amit Singh",
        avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
        role: "vendor"
      }
    },
    {
      id: 4,
      content: "Street style Pani Puri with tangy water and crispy puris! 💦 The perfect evening snack that never gets old. Each bite is an explosion of flavors!",
      image_url: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500",
      likes_count: 123,
      comments_count: 45,
      views_count: 890,
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      location: "India Gate, Delhi",
      food_tags: ["street-food", "chaat", "tangy"],
      is_active: true,
      users: {
        id: "mock-4",
        name: "Neha Gupta",
        avatar_url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
        role: "vlogger"
      }
    },
    {
      id: 5,
      content: "Homemade Biryani with tender mutton pieces and aromatic basmati rice. Cooked in traditional dum style for 2 hours! 🍛 Weekend special that's worth the wait.",
      image_url: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=500",
      likes_count: 156,
      comments_count: 67,
      views_count: 1234,
      created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      location: "Old Delhi",
      food_tags: ["biryani", "mutton", "aromatic"],
      is_active: true,
      users: {
        id: "mock-5",
        name: "Mohammed Ali",
        avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
        role: "vendor"
      }
    }
  ]

  const likePost = async (postId) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Check if already liked
      const { data: existingLike } = await supabase
        .from('post_interactions')
        .select('id')
        .eq('user_id', user.id)
        .eq('post_id', postId)
        .eq('interaction_type', 'like')
        .single()

      if (existingLike) {
        // Unlike
        await supabase
          .from('post_interactions')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', postId)
          .eq('interaction_type', 'like')

        // Decrease like count
        await supabase
          .from('posts')
          .update({ likes_count: supabase.sql`likes_count - 1` })
          .eq('id', postId)
      } else {
        // Like
        await supabase
          .from('post_interactions')
          .insert({
            user_id: user.id,
            post_id: postId,
            interaction_type: 'like'
          })

        // Increase like count
        await supabase
          .from('posts')
          .update({ likes_count: supabase.sql`likes_count + 1` })
          .eq('id', postId)
      }

      // Refresh posts
      fetchPosts()
    } catch (err) {
      console.error('Error liking post:', err)
    }
  }

  const sharePost = async (postId) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Add share interaction
      await supabase
        .from('post_interactions')
        .insert({
          user_id: user.id,
          post_id: postId,
          interaction_type: 'share'
        })

      // Increase share count
      await supabase
        .from('posts')
        .update({ shares_count: supabase.sql`shares_count + 1` })
        .eq('id', postId)

      // Refresh posts
      fetchPosts()
    } catch (err) {
      console.error('Error sharing post:', err)
    }
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const postTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now - postTime) / (1000 * 60))

    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h ago`
    
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d ago`
    
    return postTime.toLocaleDateString()
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  return {
    posts,
    loading,
    error,
    fetchPosts,
    likePost,
    sharePost,
    formatTimeAgo
  }
}
