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
  Receipt,
  CreditCard,
  Edit,
  Image,
  Sparkles,
  MessageSquare,
  Send,
  Play,
  Phone,
  HelpCircle,
  BookOpen,
  Video,
  Plus,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';

const VendorDashboardOriginal = () => {
  const [activeTab, setActiveTab] = useState('overview');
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
          <div className="bg-white p-6 rounded-2xl shadow-lg border-0">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center">
                <User className="w-7 h-7 text-green-500" />
              </div>
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                Verified
              </span>
            </div>
            <h3 className="font-bold text-gray-900 mb-1 text-lg">Profile Status</h3>
            <p className="text-sm text-gray-500">Account verified & active</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg border-0">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
              <MapPin className="w-7 h-7 text-blue-500" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1 text-lg">Stall Location</h3>
            <p className="text-sm text-gray-500">Sector 18, Noida</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg border-0">
            <div className="w-14 h-14 bg-yellow-50 rounded-2xl flex items-center justify-center mb-4">
              <Star className="w-7 h-7 text-yellow-500" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1 text-lg">Average Rating</h3>
            <div className="flex items-center space-x-2">
              <span className="text-3xl font-bold text-gray-900">4.8</span>
              <div className="flex text-yellow-400">
                {[1,2,3,4,5].map((star) => (
                  <Star key={star} className="w-5 h-5 fill-current" />
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg border-0">
            <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center mb-4">
              <Users className="w-7 h-7 text-orange-500" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1 text-lg">Total Collaborations</h3>
            <span className="text-3xl font-bold text-gray-900">24</span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Promotion Performance Analytics */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border-0">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center">
                <TrendingUp className="w-7 h-7 text-orange-500 mr-3" />
                Promotion Performance Analytics
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-orange-50 p-6 rounded-2xl border-l-4 border-orange-500">
                  <div className="flex items-center justify-between mb-3">
                    <CheckCircle className="w-6 h-6 text-orange-600" />
                    <span className="text-sm font-semibold text-orange-600 bg-orange-100 px-2 py-1 rounded-full">+12% this month</span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">Total Promotions</h3>
                  <p className="text-4xl font-bold text-gray-900">18</p>
                </div>

                <div className="bg-blue-50 p-6 rounded-2xl border-l-4 border-blue-500">
                  <div className="flex items-center justify-between mb-3">
                    <Eye className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-semibold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">+25% reach</span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">Views Generated</h3>
                  <p className="text-4xl font-bold text-gray-900">45.2K</p>
                </div>

                <div className="bg-green-50 p-6 rounded-2xl border-l-4 border-green-500">
                  <div className="flex items-center justify-between mb-3">
                    <MessageCircle className="w-6 h-6 text-green-600" />
                    <span className="text-sm font-semibold text-green-600 bg-green-100 px-2 py-1 rounded-full">High engagement</span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">Engagements</h3>
                  <p className="text-4xl font-bold text-gray-900">2.3K</p>
                </div>

                <div className="bg-purple-50 p-6 rounded-2xl border-l-4 border-purple-500">
                  <div className="flex items-center justify-between mb-3">
                    <Rocket className="w-6 h-6 text-purple-600" />
                    <span className="text-sm font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded-full">Top performer</span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">Best Post</h3>
                  <p className="text-lg font-semibold text-gray-600">Chole Bhature Special</p>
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

                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    <div>
                      <h3 className="font-medium text-gray-900">Scheduled Visits</h3>
                      <p className="text-sm text-gray-600">3 visits scheduled this week</p>
                    </div>
                  </div>
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                    3 This Week
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Camera className="w-5 h-5 text-purple-500" />
                    <div>
                      <h3 className="font-medium text-gray-900">Proof Submitted</h3>
                      <p className="text-sm text-gray-600">12 posts with proof submitted</p>
                    </div>
                  </div>
                  <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                    12 Posts
                  </span>
                </div>
              </div>
            </div>

            {/* Active Promotions Wall */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Rocket className="w-6 h-6 text-orange-500 mr-2" />
                Active Promotions Wall
              </h2>

              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">Weekend Special Combo</h3>
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium">
                      Active
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Start Date:</span>
                      <p className="font-medium">Dec 15, 2024</p>
                    </div>
                    <div>
                      <span className="text-gray-500">End Date:</span>
                      <p className="font-medium">Dec 22, 2024</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-sm text-gray-600">
                    <Camera className="w-4 h-4 mr-1" />
                    <span>3 proofs submitted</span>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">New Year Celebration</h3>
                    <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-medium">
                      Scheduled
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Start Date:</span>
                      <p className="font-medium">Dec 28, 2024</p>
                    </div>
                    <div>
                      <span className="text-gray-500">End Date:</span>
                      <p className="font-medium">Jan 2, 2025</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-1" />
                    <span>5 vloggers scheduled</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Wallet & Payments */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border-0">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Wallet className="w-6 h-6 text-orange-500 mr-3" />
                Wallet & Payments
              </h2>

              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-2xl text-white mb-6 shadow-lg">
                <h3 className="text-sm font-medium mb-2 opacity-90">Current Balance</h3>
                <p className="text-3xl font-bold">₹12,450</p>
              </div>

              <button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 px-6 rounded-xl mb-6 flex items-center justify-center transition-all duration-200 shadow-md hover:shadow-lg">
                <Plus className="w-5 h-5 mr-2" />
                Add Credits
              </button>

              <div className="space-y-4">
                <h4 className="font-bold text-gray-900 text-lg">Recent Transactions</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <div>
                      <p className="font-semibold text-gray-900">Promotion Payment</p>
                      <p className="text-sm text-gray-500">Dec 20, 2024</p>
                    </div>
                    <span className="text-red-500 font-bold">-₹2,500</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <div>
                      <p className="font-semibold text-gray-900">Wallet Recharge</p>
                      <p className="text-sm text-gray-500">Dec 18, 2024</p>
                    </div>
                    <span className="text-green-500 font-bold">+₹5,000</span>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <div>
                      <p className="font-semibold text-gray-900">Promotion Payment</p>
                      <p className="text-sm text-gray-500">Dec 15, 2024</p>
                    </div>
                    <span className="text-red-500 font-bold">-₹1,800</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu & Thela Info Management */}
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
                
                <button className="w-full bg-yellow-50 hover:bg-yellow-100 text-yellow-600 font-medium py-3 px-4 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Highlight Specials
                </button>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Current Specials</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Chole Bhature Combo</span>
                    <span className="text-orange-600 font-medium">₹120</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pani Puri Special</span>
                    <span className="text-orange-600 font-medium">₹80</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Reviews Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <MessageSquare className="w-6 h-6 text-orange-500 mr-2" />
                Customer Reviews
              </h2>

              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        R
                      </div>
                      <span className="font-medium text-gray-900">Rahul S.</span>
                    </div>
                    <div className="flex text-yellow-400">
                      {[1,2,3,4,5].map((star) => (
                        <Star key={star} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    "Amazing food quality and taste! The vlogger's recommendation was spot on."
                  </p>
                  <button className="text-orange-600 text-sm hover:text-orange-700 flex items-center">
                    <Send className="w-3 h-3 mr-1" />
                    Reply
                  </button>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        P
                      </div>
                      <span className="font-medium text-gray-900">Priya M.</span>
                    </div>
                    <div className="flex text-yellow-400">
                      {[1,2,3,4].map((star) => (
                        <Star key={star} className="w-4 h-4 fill-current" />
                      ))}
                      <Star className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    "Good taste but delivery was a bit slow. Overall satisfied with the experience."
                  </p>
                  <button className="text-orange-600 text-sm hover:text-orange-700 flex items-center">
                    <Send className="w-3 h-3 mr-1" />
                    Reply
                  </button>
                </div>
              </div>

              <div className="mt-4 text-center">
                <button className="text-orange-600 hover:text-orange-700 text-sm font-medium">
                  View All Reviews
                </button>
              </div>
            </div>

            {/* Support & Help */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <HelpCircle className="w-6 h-6 text-orange-500 mr-2" />
                Support & Help
              </h2>

              <div className="space-y-3">
                <button className="w-full bg-orange-50 hover:bg-orange-100 text-orange-600 font-medium py-3 px-4 rounded-lg flex items-center justify-center">
                  <Phone className="w-4 h-4 mr-2" />
                  Chat with Support
                </button>
                
                <button className="w-full bg-blue-50 hover:bg-blue-100 text-blue-600 font-medium py-3 px-4 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-4 h-4 mr-2" />
                  View FAQ
                </button>
                
                <button className="w-full bg-purple-50 hover:bg-purple-100 text-purple-600 font-medium py-3 px-4 rounded-lg flex items-center justify-center">
                  <Video className="w-4 h-4 mr-2" />
                  How-to Videos
                </button>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Quick Help</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>• How to work with vloggers?</p>
                  <p>• Setting up promotions</p>
                  <p>• Payment & billing support</p>
                  <p>• Menu management tips</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDashboardOriginal;