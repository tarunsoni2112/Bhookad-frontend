import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export const useMessages = () => {
  const [conversations, setConversations] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const subscriptionRef = useRef(null)

  const getOrCreateConversation = async (otherUserId) => {
    try {
      if (!user || user.id === otherUserId) return null

      // Sort IDs to ensure consistent conversation lookup
      const [participant1, participant2] = [user.id, otherUserId].sort()

      // Check if conversation exists
      let { data: conversation, error } = await supabase
        .from('conversations')
        .select('*')
        .eq('participant_1', participant1)
        .eq('participant_2', participant2)
        .single()

      if (error && error.code === 'PGRST116') {
        // Conversation doesn't exist, create it
        const { data: newConversation, error: createError } = await supabase
          .from('conversations')
          .insert({
            participant_1: participant1,
            participant_2: participant2
          })
          .select()
          .single()

        if (createError) throw createError
        conversation = newConversation
      } else if (error) {
        throw error
      }

      return conversation
    } catch (err) {
      console.error('Error getting/creating conversation:', err)
      setError(err.message)
      return null
    }
  }

  const sendMessage = async (receiverId, content, messageType = 'text') => {
    try {
      setError('')

      if (!user) {
        throw new Error('Please login to send messages')
      }

      if (!content.trim()) {
        throw new Error('Message cannot be empty')
      }

      // Get or create conversation
      const conversation = await getOrCreateConversation(receiverId)
      if (!conversation) {
        throw new Error('Failed to create conversation')
      }

      // Send message
      const { data: message, error: messageError } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          receiver_id: receiverId,
          content: content.trim(),
          message_type: messageType
        })
        .select()
        .single()

      if (messageError) throw messageError

      // Update conversation's last message
      const { error: updateError } = await supabase
        .from('conversations')
        .update({
          last_message_id: message.id,
          last_message_at: message.created_at
        })
        .eq('id', conversation.id)

      if (updateError) {
        console.error('Error updating conversation:', updateError)
      }

      return message
    } catch (err) {
      console.error('Error sending message:', err)
      setError(err.message)
      throw err
    }
  }

  const getMessages = async (otherUserId, limit = 50) => {
    try {
      setLoading(true)
      setError('')

      if (!user) return []

      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true })
        .limit(limit)

      if (error) throw error

      setMessages(data || [])
      return data || []
    } catch (err) {
      console.error('Error fetching messages:', err)
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }

  const getConversations = async () => {
    try {
      setLoading(true)
      setError('')

      if (!user) return []

      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          messages!conversations_last_message_id_fkey (
            id,
            content,
            created_at,
            sender_id
          )
        `)
        .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
        .order('last_message_at', { ascending: false })

      if (error) throw error

      setConversations(data || [])
      return data || []
    } catch (err) {
      console.error('Error fetching conversations:', err)
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }

  const markMessagesAsRead = async (otherUserId) => {
    try {
      if (!user) return

      const { error } = await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('sender_id', otherUserId)
        .eq('receiver_id', user.id)
        .eq('is_read', false)

      if (error) throw error
    } catch (err) {
      console.error('Error marking messages as read:', err)
    }
  }

  const getUnreadCount = async (otherUserId = null) => {
    try {
      if (!user) return 0

      let query = supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .eq('is_read', false)

      if (otherUserId) {
        query = query.eq('sender_id', otherUserId)
      }

      const { count, error } = await query

      if (error) throw error
      return count || 0
    } catch (err) {
      console.error('Error getting unread count:', err)
      return 0
    }
  }

  const subscribeToMessages = (otherUserId, onNewMessage) => {
    if (!user || subscriptionRef.current) return

    subscriptionRef.current = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `or(and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id}))`
        },
        (payload) => {
          console.log('New message received:', payload.new)
          if (onNewMessage) {
            onNewMessage(payload.new)
          }
          // Add to local messages state
          setMessages(prev => [...prev, payload.new])
        }
      )
      .subscribe()
  }

  const unsubscribeFromMessages = () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe()
      subscriptionRef.current = null
    }
  }

  const deleteMessage = async (messageId) => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', messageId)
        .eq('sender_id', user.id) // Only sender can delete

      if (error) throw error

      // Remove from local state
      setMessages(prev => prev.filter(msg => msg.id !== messageId))
    } catch (err) {
      console.error('Error deleting message:', err)
      setError(err.message)
    }
  }

  const searchMessages = async (query, otherUserId = null) => {
    try {
      if (!user || !query.trim()) return []

      let searchQuery = supabase
        .from('messages')
        .select('*')
        .ilike('content', `%${query}%`)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .limit(20)

      if (otherUserId) {
        searchQuery = searchQuery.or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
      }

      const { data, error } = await searchQuery

      if (error) throw error
      return data || []
    } catch (err) {
      console.error('Error searching messages:', err)
      return []
    }
  }

  // Cleanup subscription on unmount
  useEffect(() => {
    return () => {
      unsubscribeFromMessages()
    }
  }, [])

  return {
    conversations,
    messages,
    loading,
    error,
    sendMessage,
    getMessages,
    getConversations,
    markMessagesAsRead,
    getUnreadCount,
    subscribeToMessages,
    unsubscribeFromMessages,
    deleteMessage,
    searchMessages,
    getOrCreateConversation
  }
}
