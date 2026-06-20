import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Heart, MapPin } from 'lucide-react'
import api from '../lib/axios'

const WishlistPage = () => {
  const { data: wishlist, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => api.get('/api/products/wishlist').then(res => res.data),
  })

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }

  const formatDate = (date) => {
    const now = new Date()
    const productDate = new Date(date)
    const diffTime = Math.abs(now - productDate)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    return productDate.toLocaleDateString()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          My Wishlist
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Items you've saved for later
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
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
      ) : wishlist && wishlist.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlist.map((item) => (
            <Link
              key={item.id}
              to={`/products/${item.product.id}`}
              className="card group hover:shadow-lg transition-shadow"
            >
              <div className="relative">
                {item.product.images && item.product.images[0] ? (
                  <img
                    src={item.product.images[0].image_url}
                    alt={item.product.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400">No Image</span>
                  </div>
                )}
                <button className="absolute top-2 right-2 p-2 rounded-full bg-white/90 hover:bg-white transition-colors text-red-500">
                  <Heart className="h-5 w-5 fill-current" />
                </button>
              </div>
              
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 hover:text-primary-600 dark:hover:text-primary-400">
                  {item.product.title}
                </h3>
                
                <p className="text-2xl font-bold text-primary-600 mb-2">
                  {formatPrice(item.product.price)}
                </p>
                
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span className="truncate">{item.product.city}</span>
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
                  <span className="capitalize">{item.product.condition.replace('_', ' ')}</span>
                  <span>{formatDate(item.product.created_at)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Your Wishlist is Empty
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Save items you're interested in by clicking the heart icon
          </p>
          <Link to="/" className="btn-primary inline-flex items-center gap-2">
            Browse Products
          </Link>
        </div>
      )}
    </div>
  )
}

export default WishlistPage
