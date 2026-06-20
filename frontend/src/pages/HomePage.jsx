import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useProductStore } from '../store/productStore'
import ProductCard from '../components/ProductCard'
import { Search, Filter, SlidersHorizontal, ChevronDown } from 'lucide-react'
import { categoriesAPI } from '../services/api'

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedCity, setSelectedCity] = useState('')
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [selectedCondition, setSelectedCondition] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState('desc')
  
  const { fetchProducts, fetchFeaturedProducts, featuredProducts } = useProductStore()
  
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesAPI.getAll().then(res => res.data),
  })

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', searchQuery, selectedCategory, selectedCity, priceRange, selectedCondition, sortBy, sortOrder],
    queryFn: () => fetchProducts({
      search: searchQuery || undefined,
      category_id: selectedCategory || undefined,
      city: selectedCity || undefined,
      min_price: priceRange.min ? parseFloat(priceRange.min) : undefined,
      max_price: priceRange.max ? parseFloat(priceRange.max) : undefined,
      condition: selectedCondition || undefined,
      sort_by: sortBy,
      sort_order: sortOrder,
    }),
  })

  useEffect(() => {
    fetchFeaturedProducts()
  }, [fetchFeaturedProducts])

  const handleSearch = (e) => {
    e.preventDefault()
    // Search is handled by the query dependency
  }

  const conditions = ['new', 'like_new', 'good', 'fair', 'poor']

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 mb-8 text-white">
        <h1 className="text-4xl font-bold mb-4">Buy & Sell Second-Hand Products</h1>
        <p className="text-lg mb-6 opacity-90">Find great deals in your local area</p>
        
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What are you looking for?"
              className="w-full pl-12 pr-4 py-3 rounded-lg text-gray-900 focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button type="submit" className="btn-primary px-8">
            Search
          </button>
        </form>
      </div>

      {/* Featured Products */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Featured Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Main Content */}
      <div className="flex gap-8">
        {/* Filters Sidebar */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="card p-6 sticky top-24">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
              <SlidersHorizontal className="h-5 w-5 text-gray-500" />
            </div>

            {/* Categories */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                value={selectedCategory || ''}
                onChange={(e) => setSelectedCategory(e.target.value || null)}
                className="w-full input-field"
              >
                <option value="">All Categories</option>
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* City */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                City
              </label>
              <input
                type="text"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                placeholder="Enter city"
                className="w-full input-field"
              />
            </div>

            {/* Price Range */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Price Range
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                  placeholder="Min"
                  className="w-1/2 input-field"
                />
                <input
                  type="number"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                  placeholder="Max"
                  className="w-1/2 input-field"
                />
              </div>
            </div>

            {/* Condition */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Condition
              </label>
              <select
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                className="w-full input-field"
              >
                <option value="">Any Condition</option>
                {conditions.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full input-field"
              >
                <option value="created_at">Date Listed</option>
                <option value="price">Price</option>
                <option value="title">Name</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setSortOrder('desc')}
                className={`flex-1 py-2 rounded-lg text-sm ${
                  sortOrder === 'desc' 
                    ? 'bg-primary-600 text-white' 
                    : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                }`}
              >
                Desc
              </button>
              <button
                onClick={() => setSortOrder('asc')}
                className={`flex-1 py-2 rounded-lg text-sm ${
                  sortOrder === 'asc' 
                    ? 'bg-primary-600 text-white' 
                    : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                }`}
              >
                Asc
              </button>
            </div>

            <button
              onClick={() => {
                setSelectedCategory(null)
                setSelectedCity('')
                setPriceRange({ min: '', max: '' })
                setSelectedCondition('')
                setSortBy('created_at')
                setSortOrder('desc')
              }}
              className="w-full mt-4 py-2 text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400"
            >
              Clear All Filters
            </button>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden w-full mb-4 flex items-center justify-center gap-2 btn-secondary"
          >
            <Filter className="h-5 w-5" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          {/* Mobile Filters */}
          {showFilters && (
            <div className="lg:hidden card p-6 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <select
                  value={selectedCategory || ''}
                  onChange={(e) => setSelectedCategory(e.target.value || null)}
                  className="input-field"
                >
                  <option value="">Category</option>
                  {categories?.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  placeholder="City"
                  className="input-field"
                />
                <input
                  type="number"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                  placeholder="Min Price"
                  className="input-field"
                />
                <input
                  type="number"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                  placeholder="Max Price"
                  className="input-field"
                />
                <select
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                  className="input-field"
                >
                  <option value="">Condition</option>
                  {conditions.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-gray-600 dark:text-gray-400">
              {isLoading ? 'Loading...' : `${products?.length || 0} products found`}
            </p>
          </div>

          {/* Products */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 text-lg">No products found</p>
              <p className="text-gray-400 dark:text-gray-500 mt-2">Try adjusting your filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default HomePage
