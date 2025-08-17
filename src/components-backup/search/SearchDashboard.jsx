import React, { useState, useEffect, useRef } from 'react'
import { 
  Search, 
  MapPin, 
  Star, 
  Filter, 
  SlidersHorizontal,
  Clock,
  Truck,
  ShoppingBag,
  TrendingUp,
  Grid,
  List,
  X,
  ChevronDown,
  Heart,
  Phone,
  Navigation
} from 'lucide-react'
import searchService from '../../services/searchService'
import './Search.css'

const SearchDashboard = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false)
  const [trendingVendors, setTrendingVendors] = useState([])
  const [popularSearches, setPopularSearches] = useState([])
  const [filterOptions, setFilterOptions] = useState({})
  
  const [filters, setFilters] = useState({
    location: '',
    cuisine: '',
    priceRange: '',
    rating: 0,
    delivery: false,
    takeaway: false,
    openNow: false
  })

  const [sortBy, setSortBy] = useState('relevance')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalResults, setTotalResults] = useState(0)

  const searchInputRef = useRef(null)
  const suggestionsRef = useRef(null)

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (searchQuery.length >= 2) {
      loadSuggestions()
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }, [searchQuery])

  const loadInitialData = async () => {
    try {
      const [trendingResult, popularResult, filterResult] = await Promise.all([
        searchService.getTrendingVendors(8),
        searchService.getPopularSearches(),
        searchService.getFilterOptions()
      ])

      if (trendingResult.success) {
        setTrendingVendors(trendingResult.vendors)
      }

      if (popularResult.success) {
        setPopularSearches(popularResult.searches)
      }

      if (filterResult.success) {
        setFilterOptions(filterResult.options)
      }
    } catch (error) {
      console.error('Load initial data error:', error)
    }
  }

  const loadSuggestions = async () => {
    try {
      const result = await searchService.getSearchSuggestions(searchQuery)
      if (result.success) {
        setSuggestions(result.suggestions)
        setShowSuggestions(true)
      }
    } catch (error) {
      console.error('Load suggestions error:', error)
    }
  }

  const handleSearch = async (query = searchQuery, page = 1) => {
    try {
      setLoading(true)
      setShowSuggestions(false)

      const searchParams = {
        query,
        ...filters,
        sortBy,
        page,
        limit: 20
      }

      const result = await searchService.searchVendors(searchParams)

      if (result.success) {
        setSearchResults(result.vendors)
        setTotalResults(result.totalCount)
        setCurrentPage(page)
      } else {
        console.error('Search error:', result.error)
      }
    } catch (error) {
      console.error('Handle search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion.text)
    setShowSuggestions(false)
    handleSearch(suggestion.text)
  }

  const handlePopularSearchClick = (term) => {
    setSearchQuery(term)
    handleSearch(term)
  }

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    
    if (searchQuery || Object.values(newFilters).some(v => v)) {
      handleSearch(searchQuery, 1)
    }
  }

  const clearFilters = () => {
    setFilters({
      location: '',
      cuisine: '',
      priceRange: '',
      rating: 0,
      delivery: false,
      takeaway: false,
      openNow: false
    })
    handleSearch(searchQuery, 1)
  }

  const renderVendorCard = (vendor) => (
    <div key={vendor.id} className={`vendor-card ${viewMode}`}>
      <div className="vendor-image">
        <img src={vendor.image} alt={vendor.name} />
        {vendor.promotionActive && (
          <div className="promotion-badge">Promoted</div>
        )}
        <button className="favorite-btn">
          <Heart size={16} />
        </button>
      </div>

      <div className="vendor-info">
        <div className="vendor-header">
          <h3>{vendor.name}</h3>
          <div className="vendor-rating">
            <Star size={14} fill="currentColor" />
            <span>{vendor.rating}</span>
          </div>
        </div>

        <div className="vendor-details">
          <p className="cuisine">{vendor.cuisine}</p>
          <div className="location">
            <MapPin size={14} />
            <span>{vendor.location.city} • {vendor.distance}</span>
          </div>
          <div className="price-range">
            <span>{vendor.priceRange}</span>
          </div>
        </div>

        <div className="vendor-features">
          {vendor.features.delivery && (
            <span className="feature-tag">
              <Truck size={12} />
              Delivery
            </span>
          )}
          {vendor.features.takeaway && (
            <span className="feature-tag">
              <ShoppingBag size={12} />
              Takeaway
            </span>
          )}
          {vendor.features.openNow && (
            <span className="feature-tag open">
              <Clock size={12} />
              Open Now
            </span>
          )}
        </div>

        <div className="vendor-tags">
          {vendor.tags.map((tag, index) => (
            <span key={index} className="vendor-tag">{tag}</span>
          ))}
        </div>

        <div className="vendor-actions">
          <button className="action-btn primary">
            View Details
          </button>
          <button className="action-btn secondary">
            <Phone size={16} />
            Call
          </button>
          <button className="action-btn secondary">
            <Navigation size={16} />
            Directions
          </button>
        </div>
      </div>
    </div>
  )

  const renderFilters = () => (
    <div className={`filters-panel ${showFilters ? 'open' : ''}`}>
      <div className="filters-header">
        <h3>Filters</h3>
        <button className="clear-filters" onClick={clearFilters}>
          Clear All
        </button>
      </div>

      <div className="filter-group">
        <label>Location</label>
        <select 
          value={filters.location} 
          onChange={(e) => handleFilterChange('location', e.target.value)}
        >
          <option value="">All Locations</option>
          {filterOptions.cities?.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Cuisine</label>
        <select 
          value={filters.cuisine} 
          onChange={(e) => handleFilterChange('cuisine', e.target.value)}
        >
          <option value="">All Cuisines</option>
          {filterOptions.cuisines?.map(cuisine => (
            <option key={cuisine} value={cuisine}>{cuisine}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Price Range</label>
        <select 
          value={filters.priceRange} 
          onChange={(e) => handleFilterChange('priceRange', e.target.value)}
        >
          <option value="">Any Price</option>
          <option value="₹">₹ - Budget</option>
          <option value="₹₹">₹₹ - Moderate</option>
          <option value="₹₹₹">₹₹₹ - Expensive</option>
          <option value="₹₹₹₹">₹₹₹₹ - Very Expensive</option>
        </select>
      </div>

      <div className="filter-group">
        <label>Minimum Rating</label>
        <select 
          value={filters.rating} 
          onChange={(e) => handleFilterChange('rating', parseFloat(e.target.value))}
        >
          <option value={0}>Any Rating</option>
          <option value={3}>3+ Stars</option>
          <option value={4}>4+ Stars</option>
          <option value={4.5}>4.5+ Stars</option>
        </select>
      </div>

      <div className="filter-group checkboxes">
        <label className="checkbox-label">
          <input 
            type="checkbox" 
            checked={filters.delivery}
            onChange={(e) => handleFilterChange('delivery', e.target.checked)}
          />
          <span>Delivery Available</span>
        </label>
        <label className="checkbox-label">
          <input 
            type="checkbox" 
            checked={filters.takeaway}
            onChange={(e) => handleFilterChange('takeaway', e.target.checked)}
          />
          <span>Takeaway Available</span>
        </label>
        <label className="checkbox-label">
          <input 
            type="checkbox" 
            checked={filters.openNow}
            onChange={(e) => handleFilterChange('openNow', e.target.checked)}
          />
          <span>Open Now</span>
        </label>
      </div>
    </div>
  )

  return (
    <div className="search-dashboard">
      {/* Search Header */}
      <div className="search-header">
        <div className="search-container">
          <div className="search-input-wrapper">
            <Search size={20} className="search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search restaurants, cuisines, or locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="search-input"
            />
            {searchQuery && (
              <button 
                className="clear-search"
                onClick={() => {
                  setSearchQuery('')
                  setSearchResults([])
                  setShowSuggestions(false)
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Search Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div ref={suggestionsRef} className="suggestions-dropdown">
              {suggestions.map((suggestion, index) => (
                <div 
                  key={index}
                  className="suggestion-item"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <Search size={14} />
                  <span>{suggestion.text}</span>
                  <span className="suggestion-category">{suggestion.category}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button 
          className="search-btn"
          onClick={() => handleSearch()}
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {/* Popular Searches */}
      {!searchQuery && !searchResults.length && (
        <div className="popular-searches">
          <h3>Popular Searches</h3>
          <div className="popular-tags">
            {popularSearches.map((term, index) => (
              <button 
                key={index}
                className="popular-tag"
                onClick={() => handlePopularSearchClick(term)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Controls */}
      {(searchResults.length > 0 || searchQuery) && (
        <div className="search-controls">
          <div className="results-info">
            <span>{totalResults} restaurants found</span>
          </div>

          <div className="controls-right">
            <select 
              value={sortBy} 
              onChange={(e) => {
                setSortBy(e.target.value)
                handleSearch(searchQuery, 1)
              }}
              className="sort-select"
            >
              <option value="relevance">Sort by Relevance</option>
              <option value="rating">Sort by Rating</option>
              <option value="distance">Sort by Distance</option>
              <option value="newest">Sort by Newest</option>
              <option value="alphabetical">Sort A-Z</option>
            </select>

            <button 
              className={`view-toggle ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid size={16} />
            </button>
            <button 
              className={`view-toggle ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={16} />
            </button>

            <button 
              className="filters-toggle"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>
          </div>
        </div>
      )}

      <div className="search-content">
        {/* Filters Sidebar */}
        {renderFilters()}

        {/* Main Content */}
        <div className="search-results">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Searching for the best restaurants...</p>
            </div>
          ) : searchResults.length > 0 ? (
            <>
              <div className={`vendors-grid ${viewMode}`}>
                {searchResults.map(renderVendorCard)}
              </div>

              {/* Pagination */}
              {totalResults > 20 && (
                <div className="pagination">
                  <button 
                    disabled={currentPage === 1}
                    onClick={() => handleSearch(searchQuery, currentPage - 1)}
                  >
                    Previous
                  </button>
                  <span>Page {currentPage} of {Math.ceil(totalResults / 20)}</span>
                  <button 
                    disabled={currentPage >= Math.ceil(totalResults / 20)}
                    onClick={() => handleSearch(searchQuery, currentPage + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : searchQuery ? (
            <div className="empty-results">
              <Search size={48} />
              <h3>No restaurants found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          ) : (
            /* Trending Vendors */
            <div className="trending-section">
              <h2>🔥 Trending Restaurants</h2>
              <div className="vendors-grid grid">
                {trendingVendors.map(renderVendorCard)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SearchDashboard
