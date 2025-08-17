import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export const useRecommendations = () => {
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user, userProfile } = useAuth()

  const generateRecommendations = async () => {
    try {
      setLoading(true)
      setError('')

      if (!user || !userProfile) {
        setRecommendations([])
        return
      }

      // Get user's interaction history
      const userInteractions = await getUserInteractions()
      
      // Get user's preferences
      const userPreferences = userProfile.food_preferences || []
      
      // Generate different types of recommendations
      const [
        collaborativeRecs,
        contentBasedRecs,
        locationBasedRecs,
        trendingRecs
      ] = await Promise.all([
        getCollaborativeRecommendations(userInteractions),
        getContentBasedRecommendations(userPreferences),
        getLocationBasedRecommendations(),
        getTrendingRecommendations()
      ])

      // Combine and score recommendations
      const combinedRecs = combineRecommendations([
        { type: 'collaborative', items: collaborativeRecs, weight: 0.4 },
        { type: 'content', items: contentBasedRecs, weight: 0.3 },
        { type: 'location', items: locationBasedRecs, weight: 0.2 },
        { type: 'trending', items: trendingRecs, weight: 0.1 }
      ])

      setRecommendations(combinedRecs)
    } catch (err) {
      console.error('Error generating recommendations:', err)
      setError('Failed to load recommendations')
    } finally {
      setLoading(false)
    }
  }

  const getUserInteractions = async () => {
    try {
      const { data, error } = await supabase
        .from('post_interactions')
        .select(`
          *,
          posts (
            id,
            food_tags,
            location,
            user_id
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching user interactions:', error)
      return []
    }
  }

  const getCollaborativeRecommendations = async (userInteractions) => {
    try {
      // Find users with similar tastes
      const likedPosts = userInteractions
        .filter(i => i.interaction_type === 'like')
        .map(i => i.post_id)

      if (likedPosts.length === 0) return []

      // Find other users who liked similar posts
      const { data: similarUsers, error } = await supabase
        .from('post_interactions')
        .select('user_id, post_id')
        .in('post_id', likedPosts)
        .eq('interaction_type', 'like')
        .neq('user_id', user.id)

      if (error) throw error

      // Calculate user similarity scores
      const userSimilarity = {}
      similarUsers?.forEach(interaction => {
        const userId = interaction.user_id
        userSimilarity[userId] = (userSimilarity[userId] || 0) + 1
      })

      // Get top similar users
      const topSimilarUsers = Object.entries(userSimilarity)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([userId]) => userId)

      if (topSimilarUsers.length === 0) return []

      // Get posts liked by similar users that current user hasn't interacted with
      const { data: recommendations, error: recError } = await supabase
        .from('post_interactions')
        .select(`
          post_id,
          posts (
            *,
            users (
              id,
              name,
              avatar_url,
              role
            )
          )
        `)
        .in('user_id', topSimilarUsers)
        .eq('interaction_type', 'like')
        .not('post_id', 'in', `(${likedPosts.join(',')})`)

      if (recError) throw recError

      // Score and deduplicate
      const postScores = {}
      recommendations?.forEach(rec => {
        const postId = rec.post_id
        postScores[postId] = (postScores[postId] || 0) + 1
      })

      return Object.entries(postScores)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([postId, score]) => {
          const post = recommendations.find(r => r.post_id === postId)?.posts
          return { ...post, recommendation_score: score, type: 'collaborative' }
        })
        .filter(Boolean)

    } catch (error) {
      console.error('Error in collaborative filtering:', error)
      return []
    }
  }

  const getContentBasedRecommendations = async (userPreferences) => {
    try {
      if (userPreferences.length === 0) return []

      const { data, error } = await supabase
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
        .overlaps('food_tags', userPreferences)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error

      return data?.map(post => ({
        ...post,
        recommendation_score: calculateContentScore(post, userPreferences),
        type: 'content'
      })) || []

    } catch (error) {
      console.error('Error in content-based filtering:', error)
      return []
    }
  }

  const getLocationBasedRecommendations = async () => {
    try {
      // Get posts from user's city/location
      const userCity = userProfile.city
      if (!userCity) return []

      const { data, error } = await supabase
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
        .ilike('location', `%${userCity}%`)
        .eq('is_active', true)
        .order('likes_count', { ascending: false })
        .limit(15)

      if (error) throw error

      return data?.map(post => ({
        ...post,
        recommendation_score: post.likes_count * 0.1,
        type: 'location'
      })) || []

    } catch (error) {
      console.error('Error in location-based filtering:', error)
      return []
    }
  }

  const getTrendingRecommendations = async () => {
    try {
      // Get posts with high engagement in last 24 hours
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

      const { data, error } = await supabase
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
        .gte('created_at', yesterday)
        .eq('is_active', true)
        .order('likes_count', { ascending: false })
        .limit(10)

      if (error) throw error

      return data?.map(post => ({
        ...post,
        recommendation_score: calculateTrendingScore(post),
        type: 'trending'
      })) || []

    } catch (error) {
      console.error('Error in trending recommendations:', error)
      return []
    }
  }

  const calculateContentScore = (post, userPreferences) => {
    let score = 0
    
    // Tag matching
    const matchingTags = post.food_tags?.filter(tag => 
      userPreferences.includes(tag)
    ).length || 0
    score += matchingTags * 2

    // Engagement score
    score += (post.likes_count || 0) * 0.1
    score += (post.comments_count || 0) * 0.2

    // Recency bonus
    const hoursOld = (Date.now() - new Date(post.created_at)) / (1000 * 60 * 60)
    if (hoursOld < 24) score += 1

    return score
  }

  const calculateTrendingScore = (post) => {
    const hoursOld = (Date.now() - new Date(post.created_at)) / (1000 * 60 * 60)
    const engagementRate = (post.likes_count + post.comments_count * 2) / Math.max(hoursOld, 1)
    return engagementRate
  }

  const combineRecommendations = (recTypes) => {
    const allRecs = []
    
    recTypes.forEach(({ type, items, weight }) => {
      items.forEach(item => {
        allRecs.push({
          ...item,
          final_score: (item.recommendation_score || 0) * weight,
          recommendation_type: type
        })
      })
    })

    // Remove duplicates and sort by score
    const uniqueRecs = allRecs.reduce((acc, current) => {
      const existing = acc.find(item => item.id === current.id)
      if (!existing) {
        acc.push(current)
      } else if (current.final_score > existing.final_score) {
        acc[acc.indexOf(existing)] = current
      }
      return acc
    }, [])

    return uniqueRecs
      .sort((a, b) => b.final_score - a.final_score)
      .slice(0, 20)
  }

  useEffect(() => {
    if (user && userProfile) {
      generateRecommendations()
    }
  }, [user, userProfile])

  return {
    recommendations,
    loading,
    error,
    refreshRecommendations: generateRecommendations
  }
}
