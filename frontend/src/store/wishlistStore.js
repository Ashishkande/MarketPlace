import { create } from 'zustand'
import api from '../lib/axios'

export const useWishlistStore = create((set, get) => ({
  wishlist: [],
  isLoading: false,
  error: null,

  fetchWishlist: async () => {
    try {
      set({ isLoading: true, error: null })
      const response = await api.get('/api/products/wishlist')
      set({ wishlist: response.data, isLoading: false })
      return response.data
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error.response?.data?.detail || 'Failed to fetch wishlist' 
      })
      return []
    }
  },

  addToWishlist: async (productId) => {
    try {
      set({ isLoading: true })
      await api.post(`/api/products/${productId}/wishlist`)
      set({ isLoading: false })
      return { success: true }
    } catch (error) {
      set({ isLoading: false })
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Failed to add to wishlist' 
      }
    }
  },

  removeFromWishlist: async (productId) => {
    try {
      set({ isLoading: true })
      await api.delete(`/api/products/${productId}/wishlist`)
      set({ wishlist: get().wishlist.filter(item => item.product_id !== productId), isLoading: false })
      return { success: true }
    } catch (error) {
      set({ isLoading: false })
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Failed to remove from wishlist' 
      }
    }
  },

  isInWishlist: (productId) => {
    return get().wishlist.some(item => item.product_id === productId)
  },

  clearError: () => set({ error: null })
}))
