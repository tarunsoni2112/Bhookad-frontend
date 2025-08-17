import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Home, 
  ChefHat, 
  ShoppingBag, 
  Star, 
  TrendingUp, 
  Users, 
  DollarSign,
  Clock,
  MapPin,
  Settings,
  LogOut,
  Plus,
  Eye,
  Heart,
  MessageCircle
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import BiteLayout from '../social/BiteLayout'

const HomeChefDashboard = () => {
  const { user, userProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalEarnings: 0,
    activeMenuItems: 0,
    customerRating: 0,
    todayOrders: 0,
    weeklyEarnings: 0
  })

  // Mock data for home chef
  useEffect(() => {
    // Simulate loading stats
    setStats({
      totalOrders: 47,
      totalEarnings: 12500,
      activeMenuItems: 8,
      customerRating: 4.8,
      todayOrders: 3,
      weeklyEarnings: 2800
    })
  }, [])

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const menuItems = [
    {
      id: 1,
      name: 'Homemade Rajma Chawal',
      price: 120,
      image: '/api/placeholder/200/150',
      status: 'available',
      orders: 15,
      rating: 4.9
    },
    {
      id: 2,
      name: 'Fresh Roti with Dal',
      price: 80,
      image: '/api/placeholder/200/150',
      status: 'available',
      orders: 23,
      rating: 4.7
    },
    {
      id: 3,
      name: 'Homestyle Biryani',
      price: 180,
      image: '/api/placeholder/200/150',
      status: 'sold-out',
      orders: 31,
      rating: 4.9
    }
  ]

  const recentOrders = [
    {
      id: 1,
      customerName: 'Priya Sharma',
      items: 'Rajma Chawal x2',
      amount: 240,
      status: 'preparing',
      time: '10 mins ago'
    },
    {
      id: 2,
      customerName: 'Rahul Kumar',
      items: 'Dal Roti x1',
      amount: 80,
      status: 'ready',
      time: '25 mins ago'
    },
    {
      id: 3,
      customerName: 'Anjali Singh',
      items: 'Biryani x1',
      amount: 180,
      status: 'delivered',
      time: '1 hour ago'
    }
  ]

  const renderOverview = () => (
    <div className="dashboard-content">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <ShoppingBag size={24} color="#10B981" />
          </div>
          <div className="stat-info">
            <h3>{stats.totalOrders}</h3>
            <p>Total Orders</p>
            <span className="stat-change positive">+{stats.todayOrders} today</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <DollarSign size={24} color="#10B981" />
          </div>
          <div className="stat-info">
            <h3>₹{stats.totalEarnings.toLocaleString()}</h3>
            <p>Total Earnings</p>
            <span className="stat-change positive">+₹{stats.weeklyEarnings} this week</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <ChefHat size={24} color="#10B981" />
          </div>
          <div className="stat-info">
            <h3>{stats.activeMenuItems}</h3>
            <p>Menu Items</p>
            <span className="stat-change neutral">Active dishes</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Star size={24} color="#10B981" />
          </div>
          <div className="stat-info">
            <h3>{stats.customerRating}</h3>
            <p>Customer Rating</p>
            <span className="stat-change positive">Excellent!</span>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2>Recent Orders</h2>
          <button className="btn-secondary">View All</button>
        </div>
        <div className="orders-list">
          {recentOrders.map(order => (
            <div key={order.id} className="order-item">
              <div className="order-info">
                <h4>{order.customerName}</h4>
                <p>{order.items}</p>
                <span className="order-time">{order.time}</span>
              </div>
              <div className="order-amount">₹{order.amount}</div>
              <div className={`order-status ${order.status}`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Menu Items */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2>Your Menu</h2>
          <button className="btn-primary">
            <Plus size={16} />
            Add New Dish
          </button>
        </div>
        <div className="menu-grid">
          {menuItems.map(item => (
            <div key={item.id} className="menu-item-card">
              <img src={item.image} alt={item.name} />
              <div className="menu-item-info">
                <h4>{item.name}</h4>
                <p className="price">₹{item.price}</p>
                <div className="menu-item-stats">
                  <span><Eye size={14} /> {item.orders} orders</span>
                  <span><Star size={14} /> {item.rating}</span>
                </div>
                <div className={`menu-status ${item.status}`}>
                  {item.status === 'available' ? 'Available' : 'Sold Out'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <BiteLayout>
      <div className="homechef-dashboard">
        {/* Sidebar */}
        <div className="dashboard-sidebar">
          <div className="sidebar-header">
            <div className="chef-profile">
              <div className="chef-avatar">
                <ChefHat size={24} />
              </div>
              <div className="chef-info">
                <h3>{userProfile?.name || 'Home Chef'}</h3>
                <p>🏠 Home Chef</p>
              </div>
            </div>
          </div>

          <nav className="sidebar-nav">
            <button
              className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <Home size={20} />
              Overview
            </button>
            <button
              className={`nav-item ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              <ChefHat size={20} />
              Menu Management
            </button>
            <button
              className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <ShoppingBag size={20} />
              Orders
            </button>
            <button
              className={`nav-item ${activeTab === 'customers' ? 'active' : ''}`}
              onClick={() => setActiveTab('customers')}
            >
              <Users size={20} />
              Customers
            </button>
            <button
              className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveTab('analytics')}
            >
              <TrendingUp size={20} />
              Analytics
            </button>
            <button 
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings size={20} />
              Settings
            </button>
          </nav>

          <div className="sidebar-footer">
            <button className="nav-item logout" onClick={handleSignOut}>
              <LogOut size={20} />
              Sign Out
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="dashboard-main">
          <div className="dashboard-header">
            <h1>Home Chef Dashboard</h1>
            <p>Manage your home kitchen business</p>
          </div>

          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'menu' && <div className="dashboard-content"><h2>Menu Management - Coming Soon!</h2></div>}
          {activeTab === 'orders' && <div className="dashboard-content"><h2>Orders Management - Coming Soon!</h2></div>}
          {activeTab === 'customers' && <div className="dashboard-content"><h2>Customer Management - Coming Soon!</h2></div>}
          {activeTab === 'analytics' && <div className="dashboard-content"><h2>Analytics - Coming Soon!</h2></div>}
          {activeTab === 'settings' && <div className="dashboard-content"><h2>Settings - Coming Soon!</h2></div>}
        </div>
      </div>
    </BiteLayout>
  )
}

export default HomeChefDashboard
