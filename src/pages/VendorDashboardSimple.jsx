import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  MapPin, 
  Star, 
  Users, 
  TrendingUp, 
  Eye, 
  MessageCircle, 
  Rocket,
  Search,
  CheckCircle,
  Calendar,
  Camera,
  Wallet,
  Edit,
  Image,
  Sparkles,
  MessageSquare,
  Send,
  Phone,
  HelpCircle,
  BookOpen,
  Video,
  Plus,
  ArrowLeft
} from 'lucide-react';

const VendorDashboardSimple = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => navigate('/bite')}
                className="flex items-center space-x-2 text-gray-600 hover:text-orange-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="text-sm">Back to Feed</span>
              </button>
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">B</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Bhookad</h1>
                <p className="text-sm text-gray-600">Vendor Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-green-700">Verified</span>
              </div>
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="px-6 py-6">
        {/* Vendor Overview Panel */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <User className="w-6 h-6 text-green-600" />
              </div>
              <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                Verified
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Profile Status</h3>
            <p className="text-sm text-gray-600">Account verified & active</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Stall Location</h3>
            <p className="text-sm text-gray-600">Sector 18, Noida</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
              <Star className="w-6 h-6 text-yellow-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Average Rating</h3>
            <div className="flex items-center space-x-1">
              <span className="text-2xl font-bold text-gray-900">4.8</span>
              <div className="flex text-yellow-400">
                {[1,2,3,4,5].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-current" />
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Total Collaborations</h3>
            <span className="text-2xl font-bold text-gray-900">24</span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Promotion Performance Analytics */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <TrendingUp className="w-6 h-6 text-orange-500 mr-2" />
                Promotion Performance Analytics
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <CheckCircle className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium text-orange-600">+12% this month</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Total Promotions</h3>
                  <p className="text-2xl font-bold text-gray-900">18</p>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Eye className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-blue-600">+25% reach</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Views Generated</h3>
                  <p className="text-2xl font-bold text-gray-900">45.2K</p>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <MessageCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium text-green-600">High engagement</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Engagements</h3>
                  <p className="text-2xl font-bold text-gray-900">2.3K</p>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Rocket className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium text-purple-600">Top performer</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Best Post</h3>
                  <p className="text-sm text-gray-600">Chole Bhature Special</p>
                </div>
              </div>
            </div>

            {/* Vlogger Collaboration Tracker */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Users className="w-6 h-6 text-orange-500 mr-2" />
                Vlogger Collaboration Tracker
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Search className="w-5 h-5 text-gray-400" />
                    <div>
                      <h3 className="font-medium text-gray-900">Applications Pending</h3>
                      <p className="text-sm text-gray-600">5 vloggers applied for promotion</p>
                    </div>
                  </div>
                  <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">
                    5 Pending
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <div>
                      <h3 className="font-medium text-gray-900">Approved Vloggers</h3>
                      <p className="text-sm text-gray-600">8 vloggers ready for collaboration</p>
                    </div>
                  </div>
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                    8 Active
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Wallet & Payments */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Wallet className="w-6 h-6 text-orange-500 mr-2" />
                Wallet & Payments
              </h2>

              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 rounded-lg text-white mb-4">
                <h3 className="text-sm font-medium mb-1">Current Balance</h3>
                <p className="text-2xl font-bold">₹12,450</p>
              </div>

              <button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-4 rounded-lg mb-4 flex items-center justify-center">
                <Plus className="w-4 h-4 mr-2" />
                Add Credits
              </button>
            </div>

            {/* Menu Management */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Edit className="w-6 h-6 text-orange-500 mr-2" />
                Menu Management
              </h2>

              <div className="space-y-4">
                <button className="w-full bg-orange-50 hover:bg-orange-100 text-orange-600 font-medium py-3 px-4 rounded-lg flex items-center justify-center">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Menu Items
                </button>
                
                <button className="w-full bg-blue-50 hover:bg-blue-100 text-blue-600 font-medium py-3 px-4 rounded-lg flex items-center justify-center">
                  <Image className="w-4 h-4 mr-2" />
                  Upload Dish Photos
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDashboardSimple;