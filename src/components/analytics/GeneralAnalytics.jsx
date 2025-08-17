import React, { useState } from 'react'
import { 
  TrendingUp, 
  Users, 
  Store, 
  Video,
  Eye,
  Star,
  DollarSign,
  MapPin,
  Calendar,
  Award,
  Target,
  Activity
} from 'lucide-react'
import './Analytics.css'

const GeneralAnalytics = () => {
  const [timeRange, setTimeRange] = useState('30d')
  
  const platformStats = {
    totalVendors: 1250,
    totalVloggers: 340,
    totalUsers: 15600,
    totalViews: 2400000,
    totalRevenue: 850000,
    avgRating: 4.6,
    monthlyGrowth: 23.5
  }

  const topCities = [
    { name: 'Delhi', vendors: 450, vloggers: 120, growth: 18.2 },
    { name: 'Mumbai', vendors: 380, vloggers: 95, growth: 22.1 },
    { name: 'Bangalore', vendors: 220, vloggers: 65, growth: 35.6 },
    { name: 'Pune', vendors: 120, vloggers: 35, growth: 28.3 },
    { name: 'Hyderabad', vendors: 80, vloggers: 25, growth: 42.1 }
  ]

  const trendingCategories = [
    { name: 'Street Food', posts: 450, views: 850000, engagement: 8.5 },
    { name: 'Biryani', posts: 320, views: 620000, engagement: 9.2 },
    { name: 'Chaat', posts: 280, views: 480000, engagement: 7.8 },
    { name: 'Momos', posts: 240, views: 420000, engagement: 8.1 },
    { name: 'Desserts', posts: 180, views: 320000, engagement: 7.5 }
  ]

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const formatCurrency = (amount) => {
    return `₹${formatNumber(amount)}`
  }

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <div className="header-content">
          <h1>📊 Platform Analytics</h1>
          <p>Comprehensive insights into Bhookad's ecosystem</p>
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

      {/* Platform Overview */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon">
              <Store size={24} />
            </div>
            <h3>Total Vendors</h3>
          </div>
          <div className="metric-value">
            {platformStats.totalVendors.toLocaleString()}
          </div>
          <div className="metric-growth positive">
            <TrendingUp size={16} />
            <span>15.2%</span>
            <span className="growth-label">vs last month</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon">
              <Video size={24} />
            </div>
            <h3>Total Vloggers</h3>
          </div>
          <div className="metric-value">
            {platformStats.totalVloggers.toLocaleString()}
          </div>
          <div className="metric-growth positive">
            <TrendingUp size={16} />
            <span>28.6%</span>
            <span className="growth-label">vs last month</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon">
              <Users size={24} />
            </div>
            <h3>Total Users</h3>
          </div>
          <div className="metric-value">
            {formatNumber(platformStats.totalUsers)}
          </div>
          <div className="metric-growth positive">
            <TrendingUp size={16} />
            <span>32.1%</span>
            <span className="growth-label">vs last month</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon">
              <Eye size={24} />
            </div>
            <h3>Total Views</h3>
          </div>
          <div className="metric-value">
            {formatNumber(platformStats.totalViews)}
          </div>
          <div className="metric-growth positive">
            <TrendingUp size={16} />
            <span>45.8%</span>
            <span className="growth-label">vs last month</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon">
              <DollarSign size={24} />
            </div>
            <h3>Platform Revenue</h3>
          </div>
          <div className="metric-value">
            {formatCurrency(platformStats.totalRevenue)}
          </div>
          <div className="metric-growth positive">
            <TrendingUp size={16} />
            <span>38.4%</span>
            <span className="growth-label">vs last month</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon">
              <Star size={24} />
            </div>
            <h3>Average Rating</h3>
          </div>
          <div className="metric-value">
            {platformStats.avgRating}
          </div>
          <div className="metric-growth positive">
            <TrendingUp size={16} />
            <span>5.2%</span>
            <span className="growth-label">vs last month</span>
          </div>
        </div>
      </div>

      {/* Top Cities Performance */}
      <div className="performance-section">
        <div className="performance-card">
          <h3>🏙️ Top Performing Cities</h3>
          <div className="cities-list">
            {topCities.map((city, index) => (
              <div key={index} className="city-row">
                <div className="city-info">
                  <div className="city-rank">#{index + 1}</div>
                  <div className="city-details">
                    <h4>{city.name}</h4>
                    <p>{city.vendors} vendors • {city.vloggers} vloggers</p>
                  </div>
                </div>
                <div className="city-growth positive">
                  <TrendingUp size={16} />
                  <span>{city.growth.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trending Categories */}
        <div className="performance-card">
          <h3>🔥 Trending Food Categories</h3>
          <div className="categories-list">
            {trendingCategories.map((category, index) => (
              <div key={index} className="category-row">
                <div className="category-info">
                  <div className="category-rank">#{index + 1}</div>
                  <div className="category-details">
                    <h4>{category.name}</h4>
                    <p>{category.posts} posts • {formatNumber(category.views)} views</p>
                  </div>
                </div>
                <div className="category-engagement">
                  <div className="engagement-rate">{category.engagement}% engagement</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Growth Chart */}
      <div className="chart-section">
        <div className="chart-card">
          <div className="chart-header">
            <h3>📈 Platform Growth Trend</h3>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color vendors"></div>
                <span>Vendors</span>
              </div>
              <div className="legend-item">
                <div className="legend-color vloggers"></div>
                <span>Vloggers</span>
              </div>
              <div className="legend-item">
                <div className="legend-color users"></div>
                <span>Users</span>
              </div>
            </div>
          </div>
          <div className="chart-content">
            <div className="chart-bars">
              {[
                { month: 'Jan', vendors: 800, vloggers: 180, users: 8000 },
                { month: 'Feb', vendors: 920, vloggers: 220, users: 9500 },
                { month: 'Mar', vendors: 1050, vloggers: 260, users: 11200 },
                { month: 'Apr', vendors: 1150, vloggers: 290, users: 12800 },
                { month: 'May', vendors: 1200, vloggers: 320, users: 14100 },
                { month: 'Jun', vendors: 1250, vloggers: 340, users: 15600 }
              ].map((data, index) => (
                <div key={index} className="chart-bar-group">
                  <div className="chart-bars-container">
                    <div 
                      className="chart-bar vendors"
                      style={{ height: `${(data.vendors / 1500) * 100}%` }}
                      title={`Vendors: ${data.vendors}`}
                    ></div>
                    <div 
                      className="chart-bar vloggers"
                      style={{ height: `${(data.vloggers / 400) * 100}%` }}
                      title={`Vloggers: ${data.vloggers}`}
                    ></div>
                    <div 
                      className="chart-bar users"
                      style={{ height: `${(data.users / 20000) * 100}%` }}
                      title={`Users: ${data.users}`}
                    ></div>
                  </div>
                  <div className="chart-label">{data.month}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Platform Insights */}
      <div className="insights-section">
        <div className="insights-card">
          <h3>💡 Platform Insights</h3>
          <div className="insights-list">
            <div className="insight-item positive">
              <TrendingUp size={20} />
              <div>
                <h4>Exceptional Growth Momentum</h4>
                <p>Platform is experiencing 23.5% monthly growth with strong user engagement across all segments.</p>
              </div>
            </div>
            <div className="insight-item neutral">
              <Target size={20} />
              <div>
                <h4>Bangalore Leading Innovation</h4>
                <p>Bangalore shows highest growth rate at 35.6%, indicating strong tech-savvy user adoption.</p>
              </div>
            </div>
            <div className="insight-item warning">
              <Activity size={20} />
              <div>
                <h4>Opportunity in Tier-2 Cities</h4>
                <p>Consider expanding to tier-2 cities for untapped market potential and growth opportunities.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GeneralAnalytics
