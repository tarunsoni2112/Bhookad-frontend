import React, { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Eye, 
  Heart,
  Play,
  Users,
  Calendar,
  BarChart3,
  Video,
  Award,
  Target,
  Clock,
  MessageCircle
} from 'lucide-react'
import './Analytics.css'

const VloggerAnalytics = () => {
  const [timeRange, setTimeRange] = useState('30d')
  const [analytics, setAnalytics] = useState({
    totalEarnings: {
      current: 15420,
      previous: 12800,
      growth: 20.5
    },
    totalViews: {
      current: 125000,
      previous: 98000,
      growth: 27.6
    },
    totalPosts: {
      current: 18,
      previous: 14,
      growth: 28.6
    },
    avgEngagement: {
      current: 8.4,
      previous: 7.2,
      growth: 16.7
    },
    followers: {
      current: 85000,
      previous: 78000,
      growth: 9.0
    },
    collaborations: {
      current: 12,
      previous: 8,
      growth: 50.0
    }
  })

  const [earningsChart, setEarningsChart] = useState([
    { month: 'Jan', earnings: 8500, posts: 2, views: 18000 },
    { month: 'Feb', earnings: 9200, posts: 3, views: 22000 },
    { month: 'Mar', earnings: 11800, posts: 3, views: 28000 },
    { month: 'Apr', earnings: 12800, posts: 4, views: 35000 },
    { month: 'May', earnings: 14200, posts: 3, views: 42000 },
    { month: 'Jun', earnings: 15420, posts: 3, views: 48000 }
  ])

  const [topPosts, setTopPosts] = useState([
    { 
      title: 'Hidden Gem in CP - Sharma Ji Ka Dhaba',
      platform: 'youtube',
      views: 25000,
      likes: 1200,
      engagement: 9.2,
      earnings: 850,
      date: '2024-01-15'
    },
    { 
      title: 'Best Butter Chicken in Delhi? 🔥',
      platform: 'instagram',
      views: 18500,
      likes: 890,
      engagement: 8.7,
      earnings: 650,
      date: '2024-01-10'
    },
    { 
      title: 'Street Food Challenge - 5 Places in 1 Day',
      platform: 'youtube',
      views: 32000,
      likes: 1800,
      engagement: 10.1,
      earnings: 1200,
      date: '2024-01-05'
    },
    { 
      title: 'Mumbai Vada Pav vs Delhi Chaat',
      platform: 'instagram',
      views: 15000,
      likes: 720,
      engagement: 7.8,
      earnings: 480,
      date: '2024-01-02'
    }
  ])

  const [vendorCollaborations, setVendorCollaborations] = useState([
    {
      vendorName: 'Sharma Ji Ka Dhaba',
      location: 'Connaught Place',
      posts: 3,
      totalViews: 45000,
      totalEarnings: 2250,
      avgRating: 4.9,
      lastCollaboration: '2024-01-15'
    },
    {
      vendorName: 'Mumbai Chaat Corner',
      location: 'Karol Bagh',
      posts: 2,
      totalViews: 28000,
      totalEarnings: 1400,
      avgRating: 4.7,
      lastCollaboration: '2024-01-08'
    },
    {
      vendorName: 'Delhi Paratha Wala',
      location: 'Chandni Chowk',
      posts: 1,
      totalViews: 15000,
      totalEarnings: 750,
      avgRating: 4.8,
      lastCollaboration: '2024-01-01'
    }
  ])

  const getGrowthIcon = (growth) => {
    return growth > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />
  }

  const getGrowthClass = (growth) => {
    return growth > 0 ? 'positive' : 'negative'
  }

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString()}`
  }

  const getPlatformIcon = (platform) => {
    return platform === 'youtube' ? <Play size={16} /> : <Heart size={16} />
  }

  const renderMetricCard = (title, icon, current, previous, growth, format = 'number') => (
    <div className="metric-card">
      <div className="metric-header">
        <div className="metric-icon">
          {icon}
        </div>
        <h3>{title}</h3>
      </div>
      <div className="metric-value">
        {format === 'currency' ? formatCurrency(current) : 
         format === 'percentage' ? `${current}%` : 
         current.toLocaleString()}
      </div>
      <div className={`metric-growth ${getGrowthClass(growth)}`}>
        {getGrowthIcon(growth)}
        <span>{Math.abs(growth).toFixed(1)}%</span>
        <span className="growth-label">vs last period</span>
      </div>
    </div>
  )

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <div className="header-content">
          <h1>🎥 Vlogger Analytics</h1>
          <p>Track your content performance and earnings growth</p>
        </div>
        <div className="time-selector">
          <button 
            className={timeRange === '7d' ? 'active' : ''}
            onClick={() => setTimeRange('7d')}
          >
            7 Days
          </button>
          <button 
            className={timeRange === '30d' ? 'active' : ''}
            onClick={() => setTimeRange('30d')}
          >
            30 Days
          </button>
          <button 
            className={timeRange === '90d' ? 'active' : ''}
            onClick={() => setTimeRange('90d')}
          >
            90 Days
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        {renderMetricCard(
          'Total Earnings',
          <DollarSign size={24} />,
          analytics.totalEarnings.current,
          analytics.totalEarnings.previous,
          analytics.totalEarnings.growth,
          'currency'
        )}
        {renderMetricCard(
          'Total Views',
          <Eye size={24} />,
          analytics.totalViews.current,
          analytics.totalViews.previous,
          analytics.totalViews.growth
        )}
        {renderMetricCard(
          'Content Posts',
          <Video size={24} />,
          analytics.totalPosts.current,
          analytics.totalPosts.previous,
          analytics.totalPosts.growth
        )}
        {renderMetricCard(
          'Avg Engagement',
          <Heart size={24} />,
          analytics.avgEngagement.current,
          analytics.avgEngagement.previous,
          analytics.avgEngagement.growth,
          'percentage'
        )}
        {renderMetricCard(
          'Followers',
          <Users size={24} />,
          analytics.followers.current,
          analytics.followers.previous,
          analytics.followers.growth
        )}
        {renderMetricCard(
          'Collaborations',
          <Award size={24} />,
          analytics.collaborations.current,
          analytics.collaborations.previous,
          analytics.collaborations.growth
        )}
      </div>

      {/* Earnings Chart */}
      <div className="chart-section">
        <div className="chart-card">
          <div className="chart-header">
            <h3>💰 Earnings & Content Trend</h3>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color earnings"></div>
                <span>Earnings</span>
              </div>
              <div className="legend-item">
                <div className="legend-color posts"></div>
                <span>Posts</span>
              </div>
            </div>
          </div>
          <div className="chart-content">
            <div className="chart-bars">
              {earningsChart.map((data, index) => (
                <div key={index} className="chart-bar-group">
                  <div className="chart-bars-container">
                    <div 
                      className="chart-bar earnings"
                      style={{ height: `${(data.earnings / 20000) * 100}%` }}
                      title={`Earnings: ${formatCurrency(data.earnings)}`}
                    ></div>
                    <div 
                      className="chart-bar posts"
                      style={{ height: `${(data.posts / 5) * 100}%` }}
                      title={`Posts: ${data.posts}`}
                    ></div>
                  </div>
                  <div className="chart-label">{data.month}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Performing Posts */}
      <div className="performance-section">
        <div className="performance-card">
          <h3>🔥 Top Performing Posts</h3>
          <div className="posts-list">
            {topPosts.map((post, index) => (
              <div key={index} className="post-row">
                <div className="post-info">
                  <div className="post-rank">#{index + 1}</div>
                  <div className="post-details">
                    <h4>{post.title}</h4>
                    <div className="post-meta">
                      <div className="platform-badge">
                        {getPlatformIcon(post.platform)}
                        <span>{post.platform}</span>
                      </div>
                      <span>{post.views.toLocaleString()} views</span>
                      <span>{post.likes.toLocaleString()} likes</span>
                    </div>
                  </div>
                </div>
                <div className="post-earnings">
                  <div className="earnings-amount">{formatCurrency(post.earnings)}</div>
                  <div className="engagement-rate">{post.engagement}% engagement</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vendor Collaborations */}
        <div className="performance-card">
          <h3>🤝 Vendor Collaborations</h3>
          <div className="collaborations-list">
            {vendorCollaborations.map((collab, index) => (
              <div key={index} className="collaboration-row">
                <div className="vendor-info">
                  <div className="vendor-avatar">
                    {collab.vendorName.charAt(0)}
                  </div>
                  <div className="vendor-details">
                    <h4>{collab.vendorName}</h4>
                    <p>{collab.location} • {collab.posts} posts</p>
                  </div>
                </div>
                <div className="collaboration-metrics">
                  <div className="metric-row">
                    <Eye size={14} />
                    <span>{collab.totalViews.toLocaleString()}</span>
                  </div>
                  <div className="metric-row earnings">
                    <DollarSign size={14} />
                    <span>{formatCurrency(collab.totalEarnings)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Insights & Recommendations */}
      <div className="insights-section">
        <div className="insights-card">
          <h3>💡 Content Insights</h3>
          <div className="insights-list">
            <div className="insight-item positive">
              <TrendingUp size={20} />
              <div>
                <h4>Excellent Growth Trajectory</h4>
                <p>Your earnings have grown 20.5% this month. YouTube content is performing exceptionally well!</p>
              </div>
            </div>
            <div className="insight-item neutral">
              <Target size={20} />
              <div>
                <h4>High Engagement Rate</h4>
                <p>8.4% average engagement is above industry standard. Your audience loves your content!</p>
              </div>
            </div>
            <div className="insight-item warning">
              <Clock size={20} />
              <div>
                <h4>Posting Consistency</h4>
                <p>Consider maintaining 4-5 posts per month for optimal growth and earnings.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VloggerAnalytics
