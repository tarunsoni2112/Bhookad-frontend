import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export const useFollow = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()

  const followUser = async (targetUserId) => {
    try {
      setLoading(true)
      setError('')

      if (!user) {
        throw new Error('Please login to follow users')
      }

      if (user.id === targetUserId) {
        throw new Error('You cannot follow yourself')
      }

      // Check if already following
      const { data: existing, error: checkError } = await supabase
        .from('followers')
        .select('id')
        .eq('follower_id', user.id)
        .eq('following_id', targetUserId)
        .single()

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError
      }

      if (existing) {
        throw new Error('Already following this user')
      }

      // Create follow relationship
      const { error: followError } = await supabase
        .from('followers')
        .insert({
          follower_id: user.id,
          following_id: targetUserId
        })

      if (followError) throw followError

      return { success: true, message: 'Successfully followed user' }
    } catch (err) {
      console.error('Follow error:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const unfollowUser = async (targetUserId) => {
    try {
      setLoading(true)
      setError('')

      if (!user) {
        throw new Error('Please login to unfollow users')
      }

      // Remove follow relationship
      const { error } = await supabase
        .from('followers')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', targetUserId)

      if (error) throw error

      return { success: true, message: 'Successfully unfollowed user' }
    } catch (err) {
      console.error('Unfollow error:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const isFollowing = async (targetUserId) => {
    try {
      if (!user || user.id === targetUserId) return false

      const { data, error } = await supabase
        .from('followers')
        .select('id')
        .eq('follower_id', user.id)
        .eq('following_id', targetUserId)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Check following error:', error)
        return false
      }

      return !!data
    } catch (error) {
      console.error('Error checking follow status:', error)
      return false
    }
  }

  const getFollowersCount = async (userId) => {
    try {
      const { count, error } = await supabase
        .from('followers')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', userId)

      if (error) throw error
      return count || 0
    } catch (error) {
      console.error('Error getting followers count:', error)
      return 0
    }
  }

  const getFollowingCount = async (userId) => {
    try {
      const { count, error } = await supabase
        .from('followers')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', userId)

      if (error) throw error
      return count || 0
    } catch (error) {
      console.error('Error getting following count:', error)
      return 0
    }
  }

  const getFollowers = async (userId, limit = 50) => {
    try {
      const { data, error } = await supabase
        .from('followers')
        .select(`
          follower_id,
          created_at
        `)
        .eq('following_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting followers:', error)
      return []
    }
  }

  const getFollowing = async (userId, limit = 50) => {
    try {
      const { data, error } = await supabase
        .from('followers')
        .select(`
          following_id,
          created_at
        `)
        .eq('follower_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting following:', error)
      return []
    }
  }

  const getMutualFollows = async (userId) => {
    try {
      if (!user || user.id === userId) return []

      // Get users that both current user and target user follow
      const { data, error } = await supabase
        .from('followers')
        .select('following_id')
        .eq('follower_id', user.id)
        .in('following_id', 
          supabase
            .from('followers')
            .select('following_id')
            .eq('follower_id', userId)
        )

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting mutual follows:', error)
      return []
    }
  }

  const getFollowSuggestions = async (limit = 10) => {
    try {
      if (!user) return []

      // Get users that current user's following also follow
      // This is a simplified suggestion algorithm
      const { data: following, error: followingError } = await supabase
        .from('followers')
        .select('following_id')
        .eq('follower_id', user.id)

      if (followingError) throw followingError

      if (!following || following.length === 0) {
        // If user doesn't follow anyone, suggest popular users
        return []
      }

      const followingIds = following.map(f => f.following_id)

      // Get users that people I follow also follow
      const { data: suggestions, error: suggestionsError } = await supabase
        .from('followers')
        .select('following_id')
        .in('follower_id', followingIds)
        .not('following_id', 'eq', user.id)
        .limit(limit * 2) // Get more to filter out already following

      if (suggestionsError) throw suggestionsError

      // Filter out users already following
      const alreadyFollowing = followingIds
      const filtered = suggestions?.filter(s => 
        !alreadyFollowing.includes(s.following_id)
      ) || []

      // Get unique suggestions
      const uniqueSuggestions = [...new Set(filtered.map(s => s.following_id))]
        .slice(0, limit)

      return uniqueSuggestions
    } catch (error) {
      console.error('Error getting follow suggestions:', error)
      return []
    }
  }

  return {
    loading,
    error,
    followUser,
    unfollowUser,
    isFollowing,
    getFollowersCount,
    getFollowingCount,
    getFollowers,
    getFollowing,
    getMutualFollows,
    getFollowSuggestions
  }
}
