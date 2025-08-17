import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export const useModeration = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()

  const reportPost = async (postId, reportType, reason) => {
    try {
      setLoading(true)
      setError('')

      if (!user) {
        throw new Error('Please login to report content')
      }

      if (!postId || !reportType || !reason.trim()) {
        throw new Error('All fields are required')
      }

      // Check if already reported
      const { data: existing, error: checkError } = await supabase
        .from('reports')
        .select('id')
        .eq('reporter_id', user.id)
        .eq('reported_post_id', postId)
        .single()

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError
      }

      if (existing) {
        throw new Error('You have already reported this post')
      }

      // Create report
      const { error: reportError } = await supabase
        .from('reports')
        .insert({
          reporter_id: user.id,
          reported_post_id: postId,
          report_type: reportType,
          reason: reason.trim()
        })

      if (reportError) throw reportError

      return { success: true, message: 'Report submitted successfully' }
    } catch (err) {
      console.error('Report error:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const reportUser = async (reportedUserId, reportType, reason) => {
    try {
      setLoading(true)
      setError('')

      if (!user) {
        throw new Error('Please login to report users')
      }

      if (user.id === reportedUserId) {
        throw new Error('You cannot report yourself')
      }

      if (!reportedUserId || !reportType || !reason.trim()) {
        throw new Error('All fields are required')
      }

      // Check if already reported
      const { data: existing, error: checkError } = await supabase
        .from('reports')
        .select('id')
        .eq('reporter_id', user.id)
        .eq('reported_user_id', reportedUserId)
        .single()

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError
      }

      if (existing) {
        throw new Error('You have already reported this user')
      }

      // Create report
      const { error: reportError } = await supabase
        .from('reports')
        .insert({
          reporter_id: user.id,
          reported_user_id: reportedUserId,
          report_type: reportType,
          reason: reason.trim()
        })

      if (reportError) throw reportError

      return { success: true, message: 'User reported successfully' }
    } catch (err) {
      console.error('Report user error:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const blockUser = async (blockedUserId, reason = '') => {
    try {
      setLoading(true)
      setError('')

      if (!user) {
        throw new Error('Please login to block users')
      }

      if (user.id === blockedUserId) {
        throw new Error('You cannot block yourself')
      }

      // Check if already blocked
      const { data: existing, error: checkError } = await supabase
        .from('blocked_users')
        .select('id')
        .eq('blocker_id', user.id)
        .eq('blocked_id', blockedUserId)
        .single()

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError
      }

      if (existing) {
        throw new Error('User is already blocked')
      }

      // Block user
      const { error: blockError } = await supabase
        .from('blocked_users')
        .insert({
          blocker_id: user.id,
          blocked_id: blockedUserId,
          reason: reason.trim()
        })

      if (blockError) throw blockError

      return { success: true, message: 'User blocked successfully' }
    } catch (err) {
      console.error('Block user error:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const unblockUser = async (blockedUserId) => {
    try {
      setLoading(true)
      setError('')

      if (!user) {
        throw new Error('Please login to unblock users')
      }

      const { error } = await supabase
        .from('blocked_users')
        .delete()
        .eq('blocker_id', user.id)
        .eq('blocked_id', blockedUserId)

      if (error) throw error

      return { success: true, message: 'User unblocked successfully' }
    } catch (err) {
      console.error('Unblock user error:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const isUserBlocked = async (userId) => {
    try {
      if (!user || user.id === userId) return false

      const { data, error } = await supabase
        .from('blocked_users')
        .select('id')
        .eq('blocker_id', user.id)
        .eq('blocked_id', userId)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Check blocked error:', error)
        return false
      }

      return !!data
    } catch (error) {
      console.error('Error checking if user is blocked:', error)
      return false
    }
  }

  const getBlockedUsers = async () => {
    try {
      if (!user) return []

      const { data, error } = await supabase
        .from('blocked_users')
        .select('blocked_id, reason, created_at')
        .eq('blocker_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting blocked users:', error)
      return []
    }
  }

  const getMyReports = async () => {
    try {
      if (!user) return []

      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .eq('reporter_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error getting reports:', error)
      return []
    }
  }

  const filterBlockedContent = async (posts) => {
    try {
      if (!user || !posts || posts.length === 0) return posts

      // Get blocked users
      const blockedUsers = await getBlockedUsers()
      const blockedUserIds = blockedUsers.map(b => b.blocked_id)

      // Filter out posts from blocked users
      return posts.filter(post => !blockedUserIds.includes(post.user_id))
    } catch (error) {
      console.error('Error filtering blocked content:', error)
      return posts
    }
  }

  const getReportTypes = () => [
    { value: 'spam', label: 'Spam or misleading content' },
    { value: 'harassment', label: 'Harassment or bullying' },
    { value: 'inappropriate', label: 'Inappropriate content' },
    { value: 'fake', label: 'Fake information' },
    { value: 'violence', label: 'Violence or harmful content' },
    { value: 'other', label: 'Other' }
  ]

  return {
    loading,
    error,
    reportPost,
    reportUser,
    blockUser,
    unblockUser,
    isUserBlocked,
    getBlockedUsers,
    getMyReports,
    filterBlockedContent,
    getReportTypes
  }
}
