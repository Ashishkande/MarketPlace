import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProductStore } from '../store/productStore'
import { useAuthStore } from '../store/authStore'
import { categoriesAPI } from '../services/api'
import { useQuery } from '@tanstack/react-query'
import { Upload, X, Plus, Sparkles, Camera, AlertCircle, Check } from 'lucide-react'

const SellPage = () => {
  const navigate = useNavigate()
  const { createProduct, uploadImage, getAISuggestions } = useProductStore()
  const { user } = useAuthStore()
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    negotiable: true,
    condition: 'good',
    brand: '',
    location: user?.location || '',
    city: user?.city || '',
    category_id: ''
  })
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [aiSuggestions, setAiSuggestions] = useState(null)
  const [showAISuggestions, setShowAISuggestions] = useState(false)

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesAPI.getAll().then(res => res.data),
  })

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    setUploading(true)
    const newImages = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      uploading: true
    }))
    
    setImages([...images, ...newImages])

    // Simulate upload - in production, this would upload to server first
    setTimeout(() => {
      setImages(prev => prev.map(img => 
        newImages.includes(img) ? { ...img, uploading: false } : img
      ))
      setUploading(false)
    }, 1000)
  }

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleGetAISuggestions = async () => {
    if (images.length === 0) {
      setError('Please upload at least one image first')
      return
    }

    // This would be called after product creation in production
    // For now, we'll show a demo
    setAiSuggestions({
      suggested_title: 'iPhone 13 Pro Max - Excellent Condition',
      suggested_description: 'Selling my iPhone 13 Pro Max in excellent condition. No scratches, battery health 95%. Includes original box and charger. Used for 1 year with care.',
      suggested_category: 'mobile phones',
      suggested_price: 699
    })
    setShowAISuggestions(true)
  }

  const applyAISuggestions = () => {
    if (aiSuggestions) {
      setFormData(prev => ({
        ...prev,
        title: aiSuggestions.suggested_title || prev.title,
        description: aiSuggestions.suggested_description || prev.description,
        price: aiSuggestions.suggested_price || prev.price
      }))
      setShowAISuggestions(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (images.length === 0) {
      setError('Please upload at least one image')
      return
    }

    setCreating(true)

    try {
      // Create product first WITHOUT images
      const productData = {
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        negotiable: formData.negotiable,
        condition: formData.condition,
        brand: formData.brand,
        location: formData.location,
        city: formData.city,
        category_id: parseInt(formData.category_id)
      }

      const result = await createProduct(productData)

      if (result.success) {
        // Upload images to server after product is created
        for (let idx = 0; idx < images.length; idx++) {
          const img = images[idx]
          const uploadResult = await uploadImage(result.product.id, img.file, idx === 0)
          if (!uploadResult.success) {
            setError(`Failed to upload image ${idx + 1}: ${uploadResult.error}`)
            setCreating(false)
            return
          }
        }

        navigate(`/products/${result.product.id}`)
      } else {
        setError(result.error)
        setCreating(false)
      }
    } catch (err) {
      setError('Failed to create product. Please try again.')
      setCreating(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Sell Your Item
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          List your item for sale and reach thousands of buyers
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Image Upload */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Photos
            </h2>
            <button
              type="button"
              onClick={handleGetAISuggestions}
              className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
            >
              <Sparkles className="h-4 w-4" />
              AI Suggestions
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            {images.map((image, index) => (
              <div key={index} className="relative aspect-square">
                <img
                  src={image.preview}
                  alt={`Upload ${index + 1}`}
                  className="w-full h-full object-cover rounded-lg"
                />
                {index === 0 && (
                  <span className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded">
                    Primary
                  </span>
                )}
                {image.uploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}

            {images.length < 8 && (
              <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary-500 transition-colors dark:border-gray-600">
                <Camera className="h-8 w-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-500 dark:text-gray-400">Add Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Add up to 8 photos. First photo will be the cover image.
          </p>
        </div>

        {/* AI Suggestions Modal */}
        {showAISuggestions && aiSuggestions && (
          <div className="card p-6 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-2 border-primary-200 dark:border-primary-800">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-primary-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                AI-Powered Suggestions
              </h3>
            </div>
            
            <div className="space-y-3 mb-4">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Suggested Title:</label>
                <p className="font-medium text-gray-900 dark:text-white">{aiSuggestions.suggested_title}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Suggested Description:</label>
                <p className="font-medium text-gray-900 dark:text-white">{aiSuggestions.suggested_description}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Suggested Price:</label>
                <p className="font-medium text-gray-900 dark:text-white">${aiSuggestions.suggested_price}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={applyAISuggestions}
                className="btn-primary flex items-center gap-2"
              >
                <Check className="h-4 w-4" />
                Apply Suggestions
              </button>
              <button
                type="button"
                onClick={() => setShowAISuggestions(false)}
                className="btn-secondary"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Product Details */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Product Details
          </h2>

          <div className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Title *
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                required
                maxLength={80}
                className="input-field"
                placeholder="What are you selling?"
              />
              <p className="text-xs text-gray-500 mt-1">{formData.title.length}/80 characters</p>
            </div>

            <div>
              <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category *
              </label>
              <select
                id="category_id"
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="">Select a category</option>
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Price ($) *
              </label>
              <input
                id="price"
                name="price"
                type="number"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                className="input-field"
                placeholder="0.00"
              />
            </div>

            <div className="flex items-center">
              <input
                id="negotiable"
                name="negotiable"
                type="checkbox"
                checked={formData.negotiable}
                onChange={handleChange}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <label htmlFor="negotiable" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Price is negotiable
              </label>
            </div>

            <div>
              <label htmlFor="condition" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Condition *
              </label>
              <select
                id="condition"
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="new">New</option>
                <option value="like_new">Like New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </div>

            <div>
              <label htmlFor="brand" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Brand
              </label>
              <input
                id="brand"
                name="brand"
                type="text"
                value={formData.brand}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Apple, Samsung, Nike"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                maxLength={5000}
                rows={6}
                className="input-field resize-none"
                placeholder="Describe your item in detail. Include features, condition, any defects, and reason for selling."
              />
              <p className="text-xs text-gray-500 mt-1">{formData.description.length}/5000 characters</p>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Location
          </h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                City *
              </label>
              <input
                id="city"
                name="city"
                type="text"
                value={formData.city}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="e.g., New York"
              />
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Area/Neighborhood *
              </label>
              <input
                id="location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="e.g., Manhattan, Brooklyn"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            {error}
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={creating || uploading}
            className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creating ? 'Creating Listing...' : 'Post Item'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default SellPage
