import { create } from 'zustand'
import api from '../lib/axios'

export const useProductStore = create((set, get) => ({
  products: [],
  featuredProducts: [],
  currentProduct: null,
  isLoading: false,
  error: null,

  fetchProducts: async (params = {}) => {
    try {
      set({ isLoading: true, error: null })
      const response = await api.get('/api/products', { params })
      set({ products: response.data, isLoading: false })
      return response.data
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error.response?.data?.detail || 'Failed to fetch products' 
      })
      return []
    }
  },

  fetchFeaturedProducts: async () => {
    try {
      const response = await api.get('/api/products/featured')
      set({ featuredProducts: response.data })
      return response.data
    } catch (error) {
      console.error('Failed to fetch featured products:', error)
      return []
    }
  },

  fetchProductById: async (id) => {
    try {
      set({ isLoading: true, error: null })
      const response = await api.get(`/api/products/${id}`)
      set({ currentProduct: response.data, isLoading: false })
      return response.data
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error.response?.data?.detail || 'Failed to fetch product' 
      })
      return null
    }
  },

  createProduct: async (productData) => {
    try {
      set({ isLoading: true })
      const response = await api.post('/api/products', productData)
      set({ isLoading: false })
      return { success: true, product: response.data }
    } catch (error) {
      set({ isLoading: false })
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Failed to create product' 
      }
    }
  },

  updateProduct: async (id, productData) => {
    try {
      set({ isLoading: true })
      const response = await api.put(`/api/products/${id}`, productData)
      set({ isLoading: false })
      return { success: true, product: response.data }
    } catch (error) {
      set({ isLoading: false })
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Failed to update product' 
      }
    }
  },

  deleteProduct: async (id) => {
    try {
      await api.delete(`/api/products/${id}`)
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Failed to delete product' 
      }
    }
  },

  uploadImage: async (productId, file, isPrimary = false) => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('is_primary', isPrimary)
      
      const response = await api.post(`/api/products/${productId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      return { success: true, image: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Failed to upload image' 
      }
    }
  },

  getAISuggestions: async (productId) => {
    try {
      const response = await api.post(`/api/products/${productId}/ai-suggestions`)
      return { success: true, suggestions: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Failed to get AI suggestions' 
      }
    }
  },

  addToWishlist: async (productId) => {
    try {
      await api.post(`/api/products/${productId}/wishlist`)
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Failed to add to wishlist' 
      }
    }
  },

  removeFromWishlist: async (productId) => {
    try {
      await api.delete(`/api/products/${productId}/wishlist`)
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Failed to remove from wishlist' 
      }
    }
  },
}))
