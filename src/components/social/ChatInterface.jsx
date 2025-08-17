import React, { useState, useEffect, useRef } from 'react'
import { Send, ArrowLeft, MoreVertical, Search, Smile } from 'lucide-react'
import { useMessages } from '../../hooks/useMessages'
import { useAuth } from '../../contexts/AuthContext'
import './ChatInterface.css'

const ChatInterface = ({ otherUser, onBack }) => {
  const [messageText, setMessageText] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  
  const { user } = useAuth()
  const {
    messages,
    loading,
    sendMessage,
    getMessages,
    markMessagesAsRead,
    subscribeToMessages,
    unsubscribeFromMessages,
    deleteMessage
  } = useMessages()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    
    if (!messageText.trim() || loading) return

    const content = messageText.trim()
    setMessageText('')

    try {
      await sendMessage(otherUser.id, content)
      scrollToBottom()
    } catch (error) {
      console.error('Failed to send message:', error)
      // Restore message text on error
      setMessageText(content)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(e)
    }
  }

  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now - date) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    }
  }

  const handleDeleteMessage = async (messageId) => {
    if (window.confirm('Delete this message?')) {
      await deleteMessage(messageId)
    }
  }

  useEffect(() => {
    if (otherUser?.id) {
      getMessages(otherUser.id)
      markMessagesAsRead(otherUser.id)
      
      // Subscribe to real-time messages
      subscribeToMessages(otherUser.id, (newMessage) => {
        if (newMessage.sender_id === otherUser.id) {
          markMessagesAsRead(otherUser.id)
        }
        scrollToBottom()
      })
    }

    return () => {
      unsubscribeFromMessages()
    }
  }, [otherUser?.id])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Focus input when component mounts
    inputRef.current?.focus()
  }, [])

  if (!otherUser) {
    return (
      <div className="chat-interface no-chat">
        <div className="no-chat-content">
          <div className="no-chat-icon">💬</div>
          <h3>Select a conversation</h3>
          <p>Choose a conversation from the sidebar to start messaging</p>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-interface">
      {/* Chat Header */}
      <div className="chat-header">
        <div className="chat-header-left">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div className="chat-user-info">
            <img 
              src={otherUser.avatar_url || 'https://via.placeholder.com/40'} 
              alt={otherUser.name}
              className="chat-avatar"
            />
            <div className="chat-user-details">
              <h3>{otherUser.name}</h3>
              <span className="user-status">
                {otherUser.role === 'vendor' && '🏪 Vendor'}
                {otherUser.role === 'vlogger' && '🎥 Vlogger'}
                {otherUser.role === 'user' && '👤 User'}
              </span>
            </div>
          </div>
        </div>
        
        <div className="chat-header-actions">
          <button 
            className="header-action-btn"
            onClick={() => setShowSearch(!showSearch)}
          >
            <Search size={18} />
          </button>
          <button className="header-action-btn">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className="chat-search">
          <input
            type="text"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
      )}

      {/* Messages Area */}
      <div className="messages-container">
        {loading && messages.length === 0 ? (
          <div className="messages-loading">
            <div className="loading-spinner"></div>
            <p>Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="no-messages">
            <div className="no-messages-icon">💬</div>
            <h4>No messages yet</h4>
            <p>Start the conversation with {otherUser.name}</p>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((message, index) => {
              const isOwn = message.sender_id === user?.id
              const showTime = index === 0 || 
                new Date(message.created_at).getTime() - new Date(messages[index - 1].created_at).getTime() > 300000 // 5 minutes

              return (
                <div key={message.id} className={`message ${isOwn ? 'own' : 'other'}`}>
                  {showTime && (
                    <div className="message-time-divider">
                      {formatMessageTime(message.created_at)}
                    </div>
                  )}
                  
                  <div className="message-bubble">
                    <div className="message-content">
                      {message.content}
                    </div>
                    
                    <div className="message-meta">
                      <span className="message-timestamp">
                        {formatMessageTime(message.created_at)}
                      </span>
                      {isOwn && (
                        <button 
                          className="delete-message-btn"
                          onClick={() => handleDeleteMessage(message.id)}
                          title="Delete message"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="message-input-container">
        <form onSubmit={handleSendMessage} className="message-form">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Message ${otherUser.name}...`}
              className="message-input"
              rows="1"
              disabled={loading}
            />
            
            <div className="input-actions">
              <button type="button" className="emoji-btn">
                <Smile size={18} />
              </button>
              
              <button 
                type="submit" 
                className="send-btn"
                disabled={!messageText.trim() || loading}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ChatInterface
