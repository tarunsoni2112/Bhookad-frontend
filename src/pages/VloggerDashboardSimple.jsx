import React, { useState } from 'react';
import { 
  User, 
  MapPin, 
  DollarSign, 
  Camera, 
  Clock, 
  TrendingUp,
  Bell,
  Star,
  Eye,
  MessageSquare,
  Heart,
  Trophy,
  CheckCircle,
  AlertCircle,
  Play,
  Image,
  Calendar,
  Filter,
  Search,
  Languages,
  Wallet,
  BarChart3,
  Target,
  Lightbulb,
  ChevronRight,
  ExternalLink,
  HelpCircle
} from 'lucide-react';

function VloggerDashboardSimple() {
  const [activeTab, setActiveTab] = useState('overview');
  const [language, setLanguage] = useState('en');

  const vloggerStats = {
    profileVerified: true,
    totalThelas: 47,
    totalPosts: 123,
    totalEarnings: 18500,
    monthlyEarnings: 4200,
    pendingEarnings: 1800,
    totalReach: 250000,
    averageEngagement: 8.5
  };

  const navigation = [
    { id: 'overview', name: 'Overview', icon: User },
    { id: 'promotions', name: 'Available Promotions', icon: Target },
    { id: 'active', name: 'My Active Work', icon: Clock },
    { id: 'earnings', name: 'Earnings & Wallet', icon: Wallet },
    { id: 'showcase', name: 'Content Showcase', icon: Camera },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'resources', name: 'Tips & Resources', icon: Lightbulb },
    { id: 'support', name: 'Help & Support', icon: HelpCircle }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => window.history.back()}
                className="flex items-center space-x-2 text-gray-600 hover:text-orange-600 transition-colors"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
                <span className="text-sm">Back</span>
              </button>
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Bhookad</h1>
                <p className="text-xs text-orange-600">Vlogger Dashboard</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-orange-600 transition-colors"
              >
                <Languages className="w-4 h-4" />
                <span>{language === 'en' ? 'हिंदी' : 'English'}</span>
              </button>
              
              <div className="relative">
                <Bell className="w-6 h-6 text-gray-600 hover:text-orange-600 cursor-pointer transition-colors" />
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs text-white font-semibold">3</span>
                </div>
              </div>
              
              <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex-shrink-0">
            <nav className="bg-white rounded-xl shadow-lg p-4 sticky top-8">
              <div className="space-y-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all ${
                        activeTab === item.id
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                          : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Vlogger Overview</h2>
                    <div className={`flex items-center space-x-2 px-4 py-2 rounded-full ${
                      vloggerStats.profileVerified 
                        ? 'bg-green-50 text-green-700 border border-green-200' 
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {vloggerStats.profileVerified ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <AlertCircle className="w-4 h-4" />
                      )}
                      <span className="font-semibold">
                        {vloggerStats.profileVerified ? 'Verified Profile' : 'Unverified Profile'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-100 text-sm">Total Thelas</p>
                          <p className="text-2xl font-bold">{vloggerStats.totalThelas}</p>
                        </div>
                        <MapPin className="w-8 h-8 text-blue-200" />
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-purple-100 text-sm">Total Posts</p>
                          <p className="text-2xl font-bold">{vloggerStats.totalPosts}</p>
                        </div>
                        <Camera className="w-8 h-8 text-purple-200" />
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-100 text-sm">Total Earnings</p>
                          <p className="text-2xl font-bold">₹{vloggerStats.totalEarnings.toLocaleString()}</p>
                        </div>
                        <DollarSign className="w-8 h-8 text-green-200" />
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-lg p-4 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-orange-100 text-sm">This Month</p>
                          <p className="text-2xl font-bold">₹{vloggerStats.monthlyEarnings.toLocaleString()}</p>
                        </div>
                        <TrendingUp className="w-8 h-8 text-orange-200" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Total Reach</span>
                        <span className="font-semibold text-gray-900">{vloggerStats.totalReach.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Avg. Engagement</span>
                        <span className="font-semibold text-gray-900">{vloggerStats.averageEngagement}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Pending Earnings</span>
                        <span className="font-semibold text-orange-600">₹{vloggerStats.pendingEarnings.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                      <button 
                        onClick={() => setActiveTab('promotions')}
                        className="w-full flex items-center justify-between p-3 text-left border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors"
                      >
                        <span className="text-gray-700">Browse New Promotions</span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </button>
                      <button 
                        onClick={() => setActiveTab('earnings')}
                        className="w-full flex items-center justify-between p-3 text-left border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors"
                      >
                        <span className="text-gray-700">Withdraw Earnings</span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </button>
                      <button 
                        onClick={() => setActiveTab('showcase')}
                        className="w-full flex items-center justify-between p-3 text-left border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors"
                      >
                        <span className="text-gray-700">Upload New Content</span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Other tabs content */}
            {activeTab !== 'overview' && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {navigation.find(nav => nav.id === activeTab)?.name}
                </h2>
                <p className="text-gray-600">Content for {activeTab} tab will be implemented here.</p>
                <div className="mt-6 p-4 bg-orange-50 rounded-lg">
                  <p className="text-orange-700">
                    This section is ready for your custom content. The dashboard framework is complete!
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default VloggerDashboardSimple;