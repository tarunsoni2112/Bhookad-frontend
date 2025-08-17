import React, { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Eye, 
  Star,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Award,
  Clock
} from 'lucide-react'
import './Analytics.css'

const VendorAnalytics = () => {
  const [timeRange, setTimeRange] = useState('30d')
  const [analytics, setAnalytics] = useState({
    revenue: {
      current: 45000,
      previous: 38000,
      growth: 18.4
    },
    orders: {
      current: 342,
      previous: 289,
      growth: 18.3
    },
    customers: {
      current: 156,
      previous: 134,
      growth: 16.4
    },
    rating: {
      current: 4.8,
      previous: 4.6,
      growth: 4.3
    },
    vloggerCollabs: {
      current: 12,
      previous: 8,
      growth: 50.0
    },
    profileViews: {
      current: 2340,
      previous: 1890,
      growth: 23.8
    }
  })

  const [revenueChart, setRevenueChart] = useState([
    { month: 'Jan', revenue: 28000, orders: 180 },
    { month: 'Feb', revenue: 32000, orders: 210 },
    { month: 'Mar', revenue: 35000, orders: 245 },
    { month: 'Apr', revenue: 38000, orders: 289 },
    { month: 'May', revenue: 42000, orders: 315 },
    { month: 'Jun', revenue: 45000, orders: 342 }
  ])

  const [topItems, setTopItems] = useState([
    { name: 'Butter Chicken', orders: 89, revenue: 24920, growth: 15.2 },
    { name: 'Dal Makhani', orders: 76, revenue: 13680, growth: 8.7 },
    { name: 'Garlic Naan', orders: 134, revenue: 8040, growth: 22.1 },
    { name: 'Paneer Tikka', orders: 45, revenue: 9900, growth: -2.3 },
    { name: 'Biryani', orders: 32, revenue: 10240, growth: 35.6 }
  ])

  const [vloggerPerformance, setVloggerPerformance] = useState([
    { 
      name: 'FoodieExplorer', 
      posts: 3, 
      views: 45000, 
      engagement: 8.5, 
      revenue_generated: 12500,
      rating: 4.9
    },
    { 
      name: 'DelhiFoodie', 
      posts: 2, 
      views: 28000, 
      engagement: 6.2, 
      revenue_generated: 8900,
      rating: 4.7
    },
    { 
      name: 'MumbaiEats', 
      posts: 1, 
      views: 15000, 
      engagement: 7.8, 
      revenue_generated: 4200,
      rating: 4.8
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

  const renderMetricCard = (title, icon, current, previous, growth, format = 'number') => (
    <div className="metric-card">
      <div className="metric-header">
        <div className="metric-icon">
          {icon}
        </div>
        <h3>{title}</h3>
      </div>
      <div className="metric-value">
        {format === 'currency' ? formatCurrency(current) : current.toLocaleString()}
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
          <h1>📊 Vendor Analytics</h1>
          <p>Track your business performance and growth insights</p>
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
          'Total Revenue',
          <DollarSign size={24} />,
          analytics.revenue.current,
          analytics.revenue.previous,
          analytics.revenue.growth,
          'currency'
        )}
        {renderMetricCard(
          'Total Orders',
          <BarChart3 size={24} />,
          analytics.orders.current,
          analytics.orders.previous,
          analytics.orders.growth
        )}
        {renderMetricCard(
          'Unique Customers',
          <Users size={24} />,
          analytics.customers.current,
          analytics.customers.previous,
          analytics.customers.growth
        )}
        {renderMetricCard(
          'Average Rating',
          <Star size={24} />,
          analytics.rating.current,
          analytics.rating.previous,
          analytics.rating.growth
        )}
        {renderMetricCard(
          'Vlogger Collabs',
          <Award size={24} />,
          analytics.vloggerCollabs.current,
          analytics.vloggerCollabs.previous,
          analytics.vloggerCollabs.growth
        )}
        {renderMetricCard(
          'Profile Views',
          <Eye size={24} />,
          analytics.profileViews.current,
          analytics.profileViews.previous,
          analytics.profileViews.growth
        )}
      </div>

      {/* Revenue Chart */}
      <div className="chart-section">
        <div className="chart-card">
          <div className="chart-header">
            <h3>📈 Revenue & Orders Trend</h3>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color revenue"></div>
                <span>Revenue</span>
              </div>
              <div className="legend-item">
                <div className="legend-color orders"></div>
                <span>Orders</span>
              </div>
            </div>
          </div>
          <div className="chart-content">
            <div className="chart-bars">
              {revenueChart.map((data, index) => (
                <div key={index} className="chart-bar-group">
                  <div className="chart-bars-container">
                    <div 
                      className="chart-bar revenue"
                      style={{ height: `${(data.revenue / 50000) * 100}%` }}
                      title={`Revenue: ${formatCurrency(data.revenue)}`}
                    ></div>
                    <div 
                      className="chart-bar orders"
                      style={{ height: `${(data.orders / 400) * 100}%` }}
                      title={`Orders: ${data.orders}`}
                    ></div>
                  </div>
                  <div className="chart-label">{data.month}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Performing Items */}
      <div className="performance-section">
        <div className="performance-card">
          <h3>🏆 Top Performing Items</h3>
          <div className="items-list">
            {topItems.map((item, index) => (
              <div key={index} className="item-row">
                <div className="item-info">
                  <div className="item-rank">#{index + 1}</div>
                  <div className="item-details">
                    <h4>{item.name}</h4>
                    <p>{item.orders} orders • {formatCurrency(item.revenue)}</p>
                  </div>
                </div>
                <div className={`item-growth ${getGrowthClass(item.growth)}`}>
                  {getGrowthIcon(item.growth)}
                  <span>{Math.abs(item.growth).toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vlogger Performance */}
        <div className="performance-card">
          <h3>🎥 Vlogger Collaborations</h3>
          <div className="vloggers-list">
            {vloggerPerformance.map((vlogger, index) => (
              <div key={index} className="vlogger-row">
                <div className="vlogger-info">
                  <div className="vlogger-avatar">
                    {vlogger.name.charAt(0)}
                  </div>
                  <div className="vlogger-details">
                    <h4>{vlogger.name}</h4>
                    <p>{vlogger.posts} posts • {vlogger.views.toLocaleString()} views</p>
                  </div>
                </div>
                <div className="vlogger-metrics">
                  <div className="metric-small">
                    <Star size={14} />
                    <span>{vlogger.rating}</span>
                  </div>
                  <div className="metric-small revenue">
                    <span>{formatCurrency(vlogger.revenue_generated)}</span>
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
          <h3>💡 Business Insights</h3>
          <div className="insights-list">
            <div className="insight-item positive">
              <TrendingUp size={20} />
              <div>
                <h4>Strong Growth Momentum</h4>
                <p>Your revenue has grown 18.4% this month. Keep up the great work!</p>
              </div>
            </div>
            <div className="insight-item neutral">
              <Target size={20} />
              <div>
                <h4>Vlogger Collaborations Paying Off</h4>
                <p>50% increase in vlogger partnerships is driving more customers.</p>
              </div>
            </div>
            <div className="insight-item warning">
              <Activity size={20} />
              <div>
                <h4>Optimize Paneer Tikka</h4>
                <p>This item shows -2.3% growth. Consider recipe improvements or pricing.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VendorAnalytics
