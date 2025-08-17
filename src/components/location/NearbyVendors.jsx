import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Search, Clock, Phone, Star } from 'lucide-react';
import locationService from '../../services/locationService';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

const NearbyVendors = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyVendors, setNearbyVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [radius, setRadius] = useState(5); // km
  const [searchQuery, setSearchQuery] = useState('');
  const [locationPermission, setLocationPermission] = useState('unknown');
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  
  const { user } = useAuth();

  // Check location permission and load saved location on mount
  useEffect(() => {
    checkPermission();
    loadSavedLocation();
  }, [user]);

  // Load user's saved location from database
  const loadSavedLocation = async () => {
    if (!user?.id) return;

    try {
      const { data: userData, error } = await supabase
        .from('users')
        .select('latitude, longitude, address, city, state, country, pincode')
        .eq('id', user.id)
        .single();

      if (error || !userData?.latitude || !userData?.longitude) {
        console.log('📍 No saved location found');
        return;
      }

      const savedLocation = {
        latitude: userData.latitude,
        longitude: userData.longitude,
        address: userData.address,
        city: userData.city,
        state: userData.state,
        country: userData.country,
        pincode: userData.pincode,
        timestamp: new Date()
      };

      setUserLocation(savedLocation);
      console.log('📍 Loaded saved location:', savedLocation);

      // Find nearby vendors with saved location
      await findNearbyVendors(userData.latitude, userData.longitude);
    } catch (error) {
      console.error('❌ Failed to load saved location:', error);
    }
  };

  const checkPermission = async () => {
    const permission = await locationService.checkLocationPermission();
    setLocationPermission(permission);
  };

  // Get user's current location
  const getCurrentLocation = async () => {
    setLoading(true);
    setError('');
    
    try {
      console.log('🔍 Getting current location...');
      const location = await locationService.getCurrentLocation();
      setUserLocation(location);
      
      // Get address details
      const addressInfo = await locationService.reverseGeocode(
        location.latitude, 
        location.longitude
      );
      
      const locationWithAddress = { ...location, ...addressInfo };
      setUserLocation(locationWithAddress);
      
      // Save location to database if user is logged in
      if (user?.id) {
        await locationService.saveUserLocation(user.id, location, addressInfo);
      }
      
      // Find nearby vendors
      await findNearbyVendors(location.latitude, location.longitude);
      
    } catch (err) {
      console.error('❌ Location error:', err);
      setError(err.message || 'Failed to get location');
    } finally {
      setLoading(false);
    }
  };

  // Find nearby vendors
  const findNearbyVendors = async (lat, lng) => {
    try {
      console.log(`🔍 Searching vendors within ${radius}km...`);
      const vendors = await locationService.findNearbyVendors(lat, lng, radius);
      setNearbyVendors(vendors);
      console.log(`✅ Found ${vendors.length} nearby vendors`);
    } catch (err) {
      console.error('❌ Vendor search error:', err);
      setError('Failed to find nearby vendors');
    }
  };

  // Filter vendors based on search query
  const filteredVendors = nearbyVendors.filter(vendor =>
    vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vendor.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vendor.city?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle radius change
  const handleRadiusChange = async (newRadius) => {
    setRadius(newRadius);
    if (userLocation) {
      await findNearbyVendors(userLocation.latitude, userLocation.longitude);
    }
  };

  return (
    <div className="nearby-vendors-container max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <MapPin className="w-8 h-8 text-orange-500" />
          Nearby Food Vendors
        </h1>
        <p className="text-gray-600">Find delicious food near your location</p>
      </div>

      {/* Location Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Your Location</h2>
          <button
            onClick={getCurrentLocation}
            disabled={loading}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            <Navigation className="w-4 h-4" />
            {loading ? 'Getting Location...' : 'Get Current Location'}
          </button>
        </div>

        {userLocation ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-green-900">Location Found</p>
                <p className="text-green-700 text-sm">{userLocation.address}</p>
                <p className="text-green-600 text-xs mt-1">
                  Accuracy: {userLocation.accuracy?.toFixed(0)}m • 
                  Coordinates: {userLocation.latitude?.toFixed(4)}, {userLocation.longitude?.toFixed(4)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-700">Location not set</p>
                <p className="text-gray-500 text-sm">Click "Get Current Location" to find nearby vendors</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}
      </div>

      {/* Search and Filters */}
      {userLocation && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search vendors, food, area..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            {/* Radius Filter */}
            <div>
              <select
                value={radius}
                onChange={(e) => handleRadiusChange(parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value={1}>Within 1 km</option>
                <option value={2}>Within 2 km</option>
                <option value={5}>Within 5 km</option>
                <option value={10}>Within 10 km</option>
                <option value={20}>Within 20 km</option>
              </select>
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-center bg-gray-50 rounded-lg px-4 py-2">
              <span className="text-gray-700 font-medium">
                {filteredVendors.length} vendors found
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Vendors List */}
      {userLocation && (
        <div className="space-y-4">
          {filteredVendors.length > 0 ? (
            filteredVendors.map((vendor) => (
              <div key={vendor.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    {/* Vendor Avatar */}
                    <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                      {vendor.avatar_url ? (
                        <img
                          src={vendor.avatar_url}
                          alt={vendor.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-orange-600 font-bold text-xl">
                          {vendor.name.charAt(0)}
                        </span>
                      )}
                    </div>

                    {/* Vendor Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{vendor.name}</h3>
                        {vendor.is_location_verified && (
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                            Verified
                          </span>
                        )}
                        <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-xs font-medium capitalize">
                          {vendor.role}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-gray-600 mb-2">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{vendor.address}</span>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                        <div className="flex items-center gap-1">
                          <Navigation className="w-4 h-4" />
                          <span>{vendor.distance_km} km away</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>~{Math.ceil(vendor.distance_km * 3)} min</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span>4.{Math.floor(Math.random() * 5) + 3}</span>
                        </div>
                      </div>

                      {vendor.bio && (
                        <p className="text-sm text-gray-600 italic">{vendor.bio}</p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2">
                    <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                      View Menu
                    </button>
                    <button 
                      onClick={() => {
                        setSelectedVendor(vendor);
                        setShowContactModal(true);
                      }}
                      className="border border-gray-300 hover:border-orange-500 text-gray-700 hover:text-orange-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    >
                      <Phone className="w-4 h-4" />
                      Contact
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No vendors found</h3>
              <p className="text-gray-500 mb-4">
                Try increasing the search radius or check a different location
              </p>
              <button
                onClick={() => handleRadiusChange(radius + 5)}
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium"
              >
                Expand Search to {radius + 5}km
              </button>
            </div>
          )}
        </div>
      )}

      {/* Permission Denied State */}
      {locationPermission === 'denied' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
          <MapPin className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-yellow-800 mb-2">Location Access Needed</h3>
          <p className="text-yellow-700 mb-4">
            Please enable location access in your browser settings to find nearby vendors
          </p>
          <button
            onClick={getCurrentLocation}
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg font-medium"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && selectedVendor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Contact {selectedVendor.name}</h3>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  {selectedVendor.avatar_url ? (
                    <img
                      src={selectedVendor.avatar_url}
                      alt={selectedVendor.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-orange-600 font-bold">
                      {selectedVendor.name.charAt(0)}
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{selectedVendor.name}</p>
                  <p className="text-sm text-gray-500">{selectedVendor.distance_km} km away</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="space-y-3">
                  {selectedVendor.phone && (
                    <a
                      href={`tel:${selectedVendor.phone}`}
                      className="flex items-center gap-3 p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                    >
                      <Phone className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="font-medium text-green-900">Call Now</p>
                        <p className="text-sm text-green-700">{selectedVendor.phone}</p>
                      </div>
                    </a>
                  )}

                  {selectedVendor.address && (
                    <a
                      href={`https://maps.google.com/?q=${selectedVendor.latitude},${selectedVendor.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                    >
                      <MapPin className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-900">Get Directions</p>
                        <p className="text-sm text-blue-700">{selectedVendor.address}</p>
                      </div>
                    </a>
                  )}

                  <button
                    onClick={() => {
                      // Navigate to vendor profile or menu
                      console.log('View menu for:', selectedVendor.id);
                      setShowContactModal(false);
                    }}
                    className="w-full flex items-center gap-3 p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
                  >
                    <Star className="w-5 h-5 text-orange-600" />
                    <div className="text-left">
                      <p className="font-medium text-orange-900">View Menu & Reviews</p>
                      <p className="text-sm text-orange-700">See what they offer</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NearbyVendors;