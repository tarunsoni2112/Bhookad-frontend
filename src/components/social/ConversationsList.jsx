import React, { useState, useEffect } from 'react'
import { Search, MessageCircle, Plus } from 'lucide-react'
import { useMessages } from '../../hooks/useMessages'
import { useAuth } from '../../contexts/AuthContext'
import './ConversationsList.css'

const ConversationsList = ({ onSelectConversation, selectedUserId }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredConversations, setFilteredConversations] = useState([])
  const { user } = useAuth()
  const { conversations, loading, getConversations, getUnreadCount } = useMessages()

  const getOtherUser = (conversation) => {
    if (!user) return null
    
    // Mock user data for now - in real app, you'd fetch from users table
    const otherUserId = conversation.participant_1 === user.id 
      ? conversation.participant_2 
      : conversation.participant_1

    // Return mock user data
    return {
      id: otherUserId,
      name: `User ${otherUserId.slice(0, 8)}`,
      avatar_url: `https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1507003211169-0a1dd7228f2d' : '1494790108755-2616c9c0e8e0'}?w=100`,
      role: Math.random() > 0.6 ? 'vendor' : Math.random() > 0.5 ? 'vlogger' : 'user'
    }
  }

  const formatLastMessageTime = (timestamp) => {
    if (!timestamp) return ''
    
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now - date) / (1000 * 60 * 60)
    const diffInDays = diffInHours / 24

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60)
      return diffInMinutes < 1 ? 'now' : `${diffInMinutes}m`
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h`
    } else if (diffInDays < 7) {
      return `${Math.floor(diffInDays)}d`
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }
  }

  const truncateMessage = (message, maxLength = 50) => {
    if (!message) return 'No messages yet'
    return message.length > maxLength ? `${message.slice(0, maxLength)}...` : message
  }

  const filterConversations = () => {
    if (!searchQuery.trim()) {
      setFilteredConversations(conversations)
      return
    }

    const filtered = conversations.filter(conversation => {
      const otherUser = getOtherUser(conversation)
      const lastMessage = conversation.messages?.content || ''
      
      return (
        otherUser?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })
    
    setFilteredConversations(filtered)
  }

  useEffect(() => {
    getConversations()
  }, [])

  useEffect(() => {
    filterConversations()
  }, [conversations, searchQuery])

  if (loading && conversations.length === 0) {
    return (
      <div className="conversations-list loading">
        <div className="conversations-header">
          <h2>Messages</h2>
        </div>
        <div className="conversations-loading">
          <div className="loading-spinner"></div>
          <p>Loading conversations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="conversations-list">
      {/* Header */}
      <div className="conversations-header">
        <h2>Messages</h2>
        <button className="new-message-btn" title="New Message">
          <Plus size={20} />
        </button>
      </div>

      {/* Search */}
      <div className="conversations-search">
        <div className="search-wrapper">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Conversations */}
      <div className="conversations-container">
        {filteredConversations.length === 0 ? (
          <div className="no-conversations">
            {conversations.length === 0 ? (
              <>
                <div className="no-conversations-icon">
                  <MessageCircle size={48} />
                </div>
                <h3>No conversations yet</h3>
                <p>Start a conversation by visiting someone's profile and clicking message</p>
              </>
            ) : (
              <>
                <div className="no-search-results">
                  <Search size={32} />
                </div>
                <h4>No results found</h4>
                <p>Try searching with different keywords</p>
              </>
            )}
          </div>
        ) : (
          <div className="conversations-items">
            {filteredConversations.map(conversation => {
              const otherUser = getOtherUser(conversation)
              const lastMessage = conversation.messages
              const isSelected = selectedUserId === otherUser?.id
              const isUnread = lastMessage?.sender_id !== user?.id && !lastMessage?.is_read

              return (
                <div
                  key={conversation.id}
                  className={`conversation-item ${isSelected ? 'selected' : ''} ${isUnread ? 'unread' : ''}`}
                  onClick={() => onSelectConversation(otherUser)}
                >
                  <div className="conversation-avatar">
                    <img 
                      src={otherUser?.avatar_url || 'https://via.placeholder.com/48'} 
                      alt={otherUser?.name}
                    />
                    {isUnread && <div className="unread-indicator"></div>}
                  </div>

                  <div className="conversation-content">
                    <div className="conversation-header">
                      <h4 className="conversation-name">{otherUser?.name}</h4>
                      <span className="conversation-time">
                        {formatLastMessageTime(conversation.last_message_at)}
                      </span>
                    </div>

                    <div className="conversation-preview">
                      <div className="last-message">
                        {lastMessage?.sender_id === user?.id && (
                          <span className="message-sender">You: </span>
                        )}
                        <span className={`message-text ${isUnread ? 'unread-text' : ''}`}>
                          {truncateMessage(lastMessage?.content)}
                        </span>
                      </div>
                      
                      <div className="conversation-meta">
                        <span className="user-role">
                          {otherUser?.role === 'vendor' && '🏪'}
                          {otherUser?.role === 'vlogger' && '🎥'}
                          {otherUser?.role === 'user' && '👤'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default ConversationsList
