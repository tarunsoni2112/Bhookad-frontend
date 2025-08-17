import React, { useState } from 'react'
import BiteLayout from '../components/social/BiteLayout'
import ConversationsList from '../components/social/ConversationsList'
import ChatInterface from '../components/social/ChatInterface'
import './BiteMessages.css'

const BiteMessages = () => {
  const [selectedUser, setSelectedUser] = useState(null)
  const [showChat, setShowChat] = useState(false)

  const handleSelectConversation = (user) => {
    setSelectedUser(user)
    setShowChat(true)
  }

  const handleBackToList = () => {
    setShowChat(false)
    setSelectedUser(null)
  }

  return (
    <BiteLayout currentPage="messages">
      <div className="bite-messages">
        <div className="messages-container">
          {/* Desktop Layout */}
          <div className="messages-desktop">
            <div className="conversations-sidebar">
              <ConversationsList 
                onSelectConversation={handleSelectConversation}
                selectedUserId={selectedUser?.id}
              />
            </div>
            
            <div className="chat-main">
              <ChatInterface 
                otherUser={selectedUser}
                onBack={handleBackToList}
              />
            </div>
          </div>

          {/* Mobile Layout */}
          <div className="messages-mobile">
            {!showChat ? (
              <div className="mobile-conversations">
                <ConversationsList 
                  onSelectConversation={handleSelectConversation}
                  selectedUserId={selectedUser?.id}
                />
              </div>
            ) : (
              <div className="mobile-chat">
                <ChatInterface 
                  otherUser={selectedUser}
                  onBack={handleBackToList}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </BiteLayout>
  )
}

export default BiteMessages
