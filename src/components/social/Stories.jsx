import React, { useState, useEffect } from 'react'
import { Plus, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import './Stories.css'

const Stories = () => {
  const [stories, setStories] = useState([])
  const [userStories, setUserStories] = useState([])
  const [selectedStory, setSelectedStory] = useState(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const fetchStories = async () => {
    try {
      setLoading(true)

      // Mock stories data for now (until backend is properly set up)
      console.log('🔄 Fetching stories...')

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Mock data
      const mockStories = [
        {
          user: {
            id: '1',
            name: 'Food Explorer',
            avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face',
            role: 'vlogger'
          },
          stories: [
            {
              id: '1',
              image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=600&fit=crop',
              created_at: new Date().toISOString()
            }
          ]
        },
        {
          user: {
            id: '2',
            name: 'Delhi Foodie',
            avatar_url: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face',
            role: 'vlogger'
          },
          stories: [
            {
              id: '2',
              image_url: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400&h=600&fit=crop',
              created_at: new Date().toISOString()
            }
          ]
        }
      ]

      setUserStories([]) // No user stories for now
      setStories(mockStories)
      console.log('✅ Stories loaded successfully')

    } catch (err) {
      console.error('❌ Error fetching stories:', err)
      setStories([])
      setUserStories([])
    } finally {
      setLoading(false)
    }
  }

  const openStoryViewer = (storyGroup, index = 0) => {
    setSelectedStory(storyGroup)
    setCurrentIndex(index)
  }

  const closeStoryViewer = () => {
    setSelectedStory(null)
    setCurrentIndex(0)
  }

  const nextStory = () => {
    if (selectedStory && currentIndex < selectedStory.stories.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      // Move to next user's stories
      const currentUserIndex = stories.findIndex(group => group.user.id === selectedStory.user.id)
      if (currentUserIndex < stories.length - 1) {
        openStoryViewer(stories[currentUserIndex + 1], 0)
      } else {
        closeStoryViewer()
      }
    }
  }

  const prevStory = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    } else {
      // Move to previous user's stories
      const currentUserIndex = stories.findIndex(group => group.user.id === selectedStory.user.id)
      if (currentUserIndex > 0) {
        const prevGroup = stories[currentUserIndex - 1]
        openStoryViewer(prevGroup, prevGroup.stories.length - 1)
      }
    }
  }

  const handleCreateStory = () => {
    // Navigate to story creation (implement later)
    console.log('Create story clicked')
  }

  useEffect(() => {
    fetchStories()
  }, [user])

  // Auto-advance story after 5 seconds
  useEffect(() => {
    if (selectedStory) {
      const timer = setTimeout(nextStory, 5000)
      return () => clearTimeout(timer)
    }
  }, [selectedStory, currentIndex])

  if (loading) {
    return (
      <div className="stories-loading">
        <div className="story-skeleton"></div>
        <div className="story-skeleton"></div>
        <div className="story-skeleton"></div>
      </div>
    )
  }

  return (
    <>
      <div className="stories-container">
        {/* Add Story Button - Always show first */}
        <div className="story-item add-story" onClick={handleCreateStory}>
          <div className="story-avatar">
            {userStories.length > 0 ? (
              <img src={userStories[0].image_url} alt="Your story" />
            ) : (
              <div style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #FF6B35, #f7931e)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                color: 'white'
              }}>👤</div>
            )}
            <div className="add-story-icon">
              <Plus size={16} />
            </div>
          </div>
          <span className="story-label">Your Story</span>
        </div>

        {/* Mock Stories for demo */}
        {[
          { id: 1, name: 'Food Explorer', avatar: '🍕' },
          { id: 2, name: 'Delhi Foodie', avatar: '🍛' },
          { id: 3, name: 'Street Food Hunter', avatar: '🌮' },
          { id: 4, name: 'Taste Tester', avatar: '🍜' }
        ].map((mockStory, index) => (
          <div key={mockStory.id} className="story-item">
            <div className="story-avatar">
              <div style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #FF6B35, #f7931e)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>{mockStory.avatar}</div>
              <div className="story-ring"></div>
            </div>
            <span className="story-label">{mockStory.name}</span>
          </div>
        ))}

        {/* Other Users' Stories */}
        {stories.map((storyGroup, index) => (
          <div 
            key={storyGroup.user.id} 
            className="story-item"
            onClick={() => openStoryViewer(storyGroup)}
          >
            <div className="story-avatar">
              <img 
                src={storyGroup.stories[0].image_url} 
                alt={storyGroup.user.name}
              />
              <div className="story-ring"></div>
            </div>
            <span className="story-label">{storyGroup.user.name}</span>
          </div>
        ))}
      </div>

      {/* Story Viewer Modal */}
      {selectedStory && (
        <div className="story-viewer-overlay" onClick={closeStoryViewer}>
          <div className="story-viewer" onClick={(e) => e.stopPropagation()}>
            {/* Story Progress Bars */}
            <div className="story-progress">
              {selectedStory.stories.map((_, index) => (
                <div 
                  key={index} 
                  className={`progress-bar ${index <= currentIndex ? 'active' : ''}`}
                />
              ))}
            </div>

            {/* Story Header */}
            <div className="story-header">
              <div className="story-user-info">
                <img 
                  src={selectedStory.user.avatar_url || 'https://via.placeholder.com/32'} 
                  alt={selectedStory.user.name}
                  className="story-user-avatar"
                />
                <span className="story-user-name">{selectedStory.user.name}</span>
                <span className="story-time">
                  {new Date(selectedStory.stories[currentIndex].created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <button className="story-close-btn" onClick={closeStoryViewer}>
                <X size={20} />
              </button>
            </div>

            {/* Story Content */}
            <div className="story-content">
              <img 
                src={selectedStory.stories[currentIndex].image_url} 
                alt="Story"
                className="story-image"
              />
              {selectedStory.stories[currentIndex].caption && (
                <div className="story-caption">
                  {selectedStory.stories[currentIndex].caption}
                </div>
              )}
            </div>

            {/* Navigation */}
            <button className="story-nav prev" onClick={prevStory}>
              <ChevronLeft size={24} />
            </button>
            <button className="story-nav next" onClick={nextStory}>
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default Stories
