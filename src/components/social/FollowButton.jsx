import React, { useState, useEffect } from 'react'
import { UserPlus, UserMinus, Loader } from 'lucide-react'
import { useFollow } from '../../hooks/useFollow'
import { useAuth } from '../../contexts/AuthContext'
import './FollowButton.css'

const FollowButton = ({ 
  targetUserId, 
  targetUserName = 'User',
  size = 'medium', // small, medium, large
  variant = 'primary', // primary, secondary, minimal
  showIcon = true,
  onFollowChange = null // Callback when follow status changes
}) => {
  const [isFollowing, setIsFollowing] = useState(false)
  const [followersCount, setFollowersCount] = useState(0)
  const { user } = useAuth()
  const { 
    loading, 
    followUser, 
    unfollowUser, 
    isFollowing: checkIsFollowing,
    getFollowersCount 
  } = useFollow()

  const checkFollowStatus = async () => {
    if (!user || !targetUserId || user.id === targetUserId) return

    try {
      const [following, count] = await Promise.all([
        checkIsFollowing(targetUserId),
        getFollowersCount(targetUserId)
      ])
      
      setIsFollowing(following)
      setFollowersCount(count)
    } catch (error) {
      console.error('Error checking follow status:', error)
    }
  }

  const handleFollowClick = async () => {
    if (!user) {
      alert('Please login to follow users')
      return
    }

    if (user.id === targetUserId) return

    try {
      if (isFollowing) {
        await unfollowUser(targetUserId)
        setIsFollowing(false)
        setFollowersCount(prev => Math.max(0, prev - 1))
      } else {
        await followUser(targetUserId)
        setIsFollowing(true)
        setFollowersCount(prev => prev + 1)
      }

      // Call callback if provided
      if (onFollowChange) {
        onFollowChange(targetUserId, !isFollowing)
      }
    } catch (error) {
      console.error('Follow action error:', error)
      // Revert optimistic update on error
      await checkFollowStatus()
    }
  }

  useEffect(() => {
    checkFollowStatus()
  }, [user, targetUserId])

  // Don't show button for own profile
  if (!user || user.id === targetUserId) {
    return null
  }

  const getButtonClass = () => {
    let classes = ['follow-button', `size-${size}`, `variant-${variant}`]
    
    if (isFollowing) {
      classes.push('following')
    }
    
    if (loading) {
      classes.push('loading')
    }
    
    return classes.join(' ')
  }

  const getButtonText = () => {
    if (loading) return 'Loading...'
    if (isFollowing) return 'Following'
    return 'Follow'
  }

  const getButtonIcon = () => {
    if (loading) return <Loader size={16} className="spin" />
    if (isFollowing) return <UserMinus size={16} />
    return <UserPlus size={16} />
  }

  return (
    <div className="follow-button-container">
      <button
        className={getButtonClass()}
        onClick={handleFollowClick}
        disabled={loading}
        title={isFollowing ? `Unfollow ${targetUserName}` : `Follow ${targetUserName}`}
      >
        {showIcon && getButtonIcon()}
        <span className="button-text">{getButtonText()}</span>
      </button>
      
      {variant !== 'minimal' && followersCount > 0 && (
        <span className="followers-count">
          {followersCount} {followersCount === 1 ? 'follower' : 'followers'}
        </span>
      )}
    </div>
  )
}

export default FollowButton
