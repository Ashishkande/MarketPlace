import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  User, 
  Heart, 
  Share2, 
  MessageCircle,
  AlertCircle,
  CheckCircle,
  X
} from 'lucide-react'
import { useProductStore } from '../store/productStore'
import { useAuthStore } from '../store/authStore'
import { useWishlistStore } from '../store/wishlistStore'

const ProductDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentProduct, fetchProductById } = useProductStore()
  const { user } = useAuthStore()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlistStore()
  const [selectedImage, setSelectedImage] = useState(0)
  const [showContactModal, setShowContactModal] = useState(false)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProductById(id)
  }, [id, fetchProductById])

  const handleToggleWishlist = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    try {
      if (isInWishlist(parseInt(id))) {
        await removeFromWishlist(parseInt(id))
      } else {
        await addToWishlist(parseInt(id))
      }
    } catch (err) {
      setError('Failed to update wishlist')
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!message.trim()) return

    setSending(true)
    setError('')

    try {
      // TODO: Implement message sending
      await new Promise(resolve => setTimeout(resolve, 1000))
      setShowContactModal(false)
      setMessage('')
    } catch (err) {
      setError('Failed to send message')
      setSending(false)
    }
  }

  if (!currentProduct) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading product...</p>
        </div>
      </div>
    )
  }

  const images = currentProduct.images || []
  const primaryImage = images.length > 0 ? images[0].image_url : null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
            Back
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Images */}
          <div className="space-y-4">
            {primaryImage ? (
              <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                <img
                  src={primaryImage}
                  alt={currentProduct.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-square rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                <span className="text-gray-400 dark:text-gray-500">No image available</span>
              </div>
            )}

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      selectedImage === idx
                        ? 'border-primary-500'
                        : 'border-transparent'
                    }`}
                  >
                    <img
                      src={img.image_url}
                      alt={`${currentProduct.title} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {currentProduct.title}
              </h1>
              <p className="text-4xl font-bold text-primary-600">
                ${currentProduct.price}
                {currentProduct.negotiable && (
                  <span className="text-lg font-normal text-gray-600 dark:text-gray-400 ml-2">
                    (Negotiable)
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={handleToggleWishlist}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                  isInWishlist(currentProduct.id)
                    ? 'border-red-500 text-red-500 bg-red-50 dark:bg-red-900/20'
                    : 'border-gray-300 text-gray-600 dark:border-gray-600 dark:text-gray-400'
                }`}
              >
                <Heart className={`h-5 w-5 ${isInWishlist(currentProduct.id) ? 'fill-current' : ''}`} />
                {isInWishlist(currentProduct.id) ? 'Saved' : 'Save'}
              </button>
              <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-600 dark:border-gray-600 dark:text-gray-400">
                <Share2 className="h-5 w-5" />
                Share
              </button>
            </div>

            <div className="card space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                  <User className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {currentProduct.seller?.name || 'Unknown Seller'}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {currentProduct.seller?.location || 'Location not specified'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => {
                    if (!user) {
                      navigate('/login')
                      return
                    }
                    setShowContactModal(true)
                  }}
                  className="w-full btn-primary flex items-center justify-center gap-2"
                >
                  <MessageCircle className="h-5 w-5" />
                  Contact Seller
                </button>
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Description
              </h2>
              <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                {currentProduct.description}
              </p>
            </div>

            <div className="card space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Details
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {currentProduct.location}, {currentProduct.city}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Posted</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {new Date(currentProduct.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Condition</p>
                  <p className="font-medium text-gray-900 dark:text-white capitalize">
                    {currentProduct.condition.replace('_', ' ')}
                  </p>
                </div>
                {currentProduct.brand && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Brand</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {currentProduct.brand}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Contact Seller
              </h3>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSendMessage} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Your Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="input-field resize-none"
                  placeholder="Hi, I'm interested in this item..."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full btn-primary"
              >
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductDetailPage
