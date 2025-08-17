import React, { useState, useEffect } from 'react'
import { Send, Heart } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import './Comments.css'

const Comments = ({ postId, isOpen, onClose }) => {
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { user } = useAuth()

  const fetchComments = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          users (
            id,
            name,
            avatar_url,
            role
          )
        `)
        .eq('post_id', postId)
        .eq('is_active', true)
        .order('created_at', { ascending: true })

      if (error) throw error
      setComments(data || [])
    } catch (err) {
      console.error('Error fetching comments:', err)
    } finally {
      setLoading(false)
    }
  }

  const submitComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    try {
      setSubmitting(true)
      
      // Insert comment
      const { data, error } = await supabase
        .from('comments')
        .insert({
          post_id: postId,
          user_id: user.id,
          content: newComment.trim()
        })
        .select(`
          *,
          users (
            id,
            name,
            avatar_url,
            role
          )
        `)
        .single()

      if (error) throw error

      // Update post comment count
      await supabase
        .from('posts')
        .update({ comments_count: supabase.sql`comments_count + 1` })
        .eq('id', postId)

      // Add to local state
      setComments([...comments, data])
      setNewComment('')
    } catch (err) {
      console.error('Error submitting comment:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const commentTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now - commentTime) / (1000 * 60))

    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m`
    
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h`
    
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d`
  }

  useEffect(() => {
    if (isOpen && postId) {
      fetchComments()
    }
  }, [isOpen, postId])

  if (!isOpen) return null

  return (
    <div className="comments-overlay" onClick={onClose}>
      <div className="comments-modal" onClick={(e) => e.stopPropagation()}>
        <div className="comments-header">
          <h3>Comments</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="comments-list">
          {loading ? (
            <div className="comments-loading">
              <div className="loading-spinner"></div>
              <p>Loading comments...</p>
            </div>
          ) : comments.length === 0 ? (
            <div className="no-comments">
              <p>No comments yet. Be the first to comment! 💬</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="comment-item">
                <img 
                  src={comment.users?.avatar_url || 'https://via.placeholder.com/32'} 
                  alt={comment.users?.name}
                  className="comment-avatar"
                />
                <div className="comment-content">
                  <div className="comment-header">
                    <span className="comment-author">{comment.users?.name}</span>
                    <span className="comment-time">{formatTimeAgo(comment.created_at)}</span>
                  </div>
                  <p className="comment-text">{comment.content}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {user && (
          <form onSubmit={submitComment} className="comment-form">
            <img 
              src={user.user_metadata?.avatar_url || 'https://via.placeholder.com/32'} 
              alt="Your avatar"
              className="form-avatar"
            />
            <div className="comment-input-container">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="comment-input"
                maxLength={500}
                disabled={submitting}
              />
              <button
                type="submit"
                className="send-btn"
                disabled={!newComment.trim() || submitting}
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default Comments
