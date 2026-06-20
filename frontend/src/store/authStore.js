import { create } from 'zustand'
import api from '../lib/axios'

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  checkAuth: async () => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      set({ isAuthenticated: false, user: null })
      return
    }

    try {
      set({ isLoading: true })
      const response = await api.get('/api/auth/me')
      set({ user: response.data, isAuthenticated: true, isLoading: false })
    } catch (error) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      set({ isAuthenticated: false, user: null, isLoading: false })
    }
  },

  login: async (email, password) => {
    try {
      set({ isLoading: true })
      const formData = new FormData()
      formData.append('username', email)
      formData.append('password', password)
      
      const response = await api.post('/api/auth/login', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      const { access_token, refresh_token, user } = response.data
      localStorage.setItem('access_token', access_token)
      localStorage.setItem('refresh_token', refresh_token)
      
      set({ user, isAuthenticated: true, isLoading: false })
      return { success: true }
    } catch (error) {
      set({ isLoading: false })
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      }
    }
  },

  register: async (userData) => {
    try {
      set({ isLoading: true })
      const response = await api.post('/api/auth/register', userData)
      set({ isLoading: false })
      return { success: true, user: response.data }
    } catch (error) {
      set({ isLoading: false })
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Registration failed' 
      }
    }
  },

  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ user: null, isAuthenticated: false })
  },

  updateProfile: async (userData) => {
    try {
      const response = await api.put('/api/auth/me', userData)
      set({ user: response.data })
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Update failed' 
      }
    }
  },
}))
