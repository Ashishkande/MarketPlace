import { Link } from 'react-router-dom'
import { MapPin, Heart, Eye } from 'lucide-react'
import { cn } from '../utils/cn'

const ProductCard = ({ product, onToggleWishlist, isWishlisted = false }) => {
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
    <div className="card group hover:shadow-lg transition-shadow duration-200">
      <div className="relative">
        {product.primary_image ? (
          <img
            src={product.primary_image}
            alt={product.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-400">No Image</span>
          </div>
        )}
        
        <button
          onClick={() => onToggleWishlist?.(product.id)}
          className={cn(
            "absolute top-2 right-2 p-2 rounded-full bg-white/90 hover:bg-white transition-colors",
            isWishlisted ? "text-red-500" : "text-gray-400 hover:text-red-500"
          )}
        >
          <Heart className={cn("h-5 w-5", isWishlisted && "fill-current")} />
        </button>
        
        {product.is_featured && (
          <span className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded">
            Featured
          </span>
        )}
      </div>
      
      <div className="p-4">
        <Link to={`/products/${product.id}`}>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 hover:text-primary-600 dark:hover:text-primary-400">
            {product.title}
          </h3>
        </Link>
        
        <p className="text-2xl font-bold text-primary-600 mb-2">
          {formatPrice(product.price)}
        </p>
        
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="truncate">{product.city}</span>
        </div>
        
        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
          <span className="capitalize">{product.condition.replace('_', ' ')}</span>
          <span>{formatDate(product.created_at)}</span>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
