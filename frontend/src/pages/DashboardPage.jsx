import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '../store/authStore'
import { Package, Heart, MessageSquare, Settings, LogOut, User, MapPin, Calendar, Eye, MessageCircle, TrendingUp, CheckCircle, Clock, XCircle, MoreVertical, Edit, Trash2 } from 'lucide-react'
import api from '../lib/axios'

const DashboardPage = () => {
  const { user, logout, updateProfile } = useAuthStore()
  const [activeTab, setActiveTab] = useState('ads')
  const [statusFilter, setStatusFilter] = useState('all')
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    city: user?.city || '',
    bio: user?.bio || ''
  })

  const { data: myListings } = useQuery({
    queryKey: ['my-listings'],
    queryFn: () => api.get('/api/users/me/listings').then(res => res.data),
  })

  const { data: myWishlist } = useQuery({
    queryKey: ['my-wishlist'],
    queryFn: () => api.get('/api/products/wishlist').then(res => res.data),
    enabled: activeTab === 'wishlist'
  })

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    const result = await updateProfile(profileData)
    if (result.success) {
      setEditingProfile(false)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
      case 'sold':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
      case 'draft':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
      case 'inactive':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return <CheckCircle className="h-4 w-4" />
      case 'sold':
        return <Package className="h-4 w-4" />
      case 'draft':
        return <Clock className="h-4 w-4" />
      case 'inactive':
        return <XCircle className="h-4 w-4" />
      default:
        return null
    }
  }

  // Calculate stats
  const stats = myListings ? {
    total: myListings.length,
    active: myListings.filter(p => p.status === 'active').length,
    sold: myListings.filter(p => p.status === 'sold').length,
    views: myListings.reduce((sum, p) => sum + (p.view_count || 0), 0),
    inquiries: myListings.reduce((sum, p) => sum + (p.inquiry_count || 0), 0)
  } : { total: 0, active: 0, sold: 0, views: 0, inquiries: 0 }

  const filteredListings = myListings ? myListings.filter(listing => {
    if (statusFilter === 'all') return true
    return listing.status?.toLowerCase() === statusFilter
  }) : []

  const tabs = [
    { id: 'ads', label: 'My Ads', icon: Package },
    { id: 'wishlist', label: 'Favorites', icon: Heart },
    { id: 'chats', label: 'Chats', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Account
              </h1>
              <p className="text-sm text-gray-600">{user?.email}</p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="h-5 w-5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats Cards */}
        {activeTab === 'ads' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Package className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  <p className="text-sm text-gray-600">Total Ads</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
                  <p className="text-sm text-gray-600">Active</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Eye className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.views}</p>
                  <p className="text-sm text-gray-600">Total Views</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <MessageCircle className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.inquiries}</p>
                  <p className="text-sm text-gray-600">Inquiries</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  {user?.profile_image ? (
                    <img
                      src={user.profile_image}
                      alt={user.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                      <span className="text-lg font-bold text-primary-600">
                        {user?.name?.charAt(0) || 'U'}
                      </span>
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-gray-900">{user?.name}</p>
                    {user?.is_verified && (
                      <span className="text-xs text-green-600">✓ Verified</span>
                    )}
                  </div>
                </div>
              </div>

              <nav className="p-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-50 text-primary-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {tab.label}
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* My Ads */}
            {activeTab === 'ads' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">
                    My Ads
                  </h2>
                  <Link to="/sell" className="btn-primary flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Post Ad
                  </Link>
                </div>

                {/* Status Filter */}
                <div className="flex gap-2 mb-4">
                  {['all', 'active', 'sold', 'draft'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setStatusFilter(filter)}
                      className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                        statusFilter === filter
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                {filteredListings && filteredListings.length > 0 ? (
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="text-left px-4 py-3 text-sm font-medium text-gray-700">Ad</th>
                          <th className="text-left px-4 py-3 text-sm font-medium text-gray-700">Status</th>
                          <th className="text-left px-4 py-3 text-sm font-medium text-gray-700">Views</th>
                          <th className="text-left px-4 py-3 text-sm font-medium text-gray-700">Inquiries</th>
                          <th className="text-left px-4 py-3 text-sm font-medium text-gray-700">Posted</th>
                          <th className="text-left px-4 py-3 text-sm font-medium text-gray-700">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredListings.map((listing) => (
                          <tr key={listing.id} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                {listing.primary_image ? (
                                  <img
                                    src={listing.primary_image}
                                    alt={listing.title}
                                    className="w-16 h-16 object-cover rounded"
                                  />
                                ) : (
                                  <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                                    <span className="text-gray-400 text-xs">No img</span>
                                  </div>
                                )}
                                <div>
                                  <p className="font-medium text-gray-900 line-clamp-1">{listing.title}</p>
                                  <p className="text-sm font-bold text-primary-600">{formatPrice(listing.price)}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(listing.status)}`}>
                                {getStatusIcon(listing.status)}
                                {listing.status?.toLowerCase()}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">{listing.view_count || 0}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{listing.inquiry_count || 0}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{formatDate(listing.created_at)}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <button className="p-1 hover:bg-gray-100 rounded">
                                  <Edit className="h-4 w-4 text-gray-600" />
                                </button>
                                <button className="p-1 hover:bg-gray-100 rounded">
                                  <Trash2 className="h-4 w-4 text-red-600" />
                                </button>
                                <button className="p-1 hover:bg-gray-100 rounded">
                                  <MoreVertical className="h-4 w-4 text-gray-600" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                    <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No ads yet
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Start selling by posting your first ad
                    </p>
                    <Link to="/sell" className="btn-primary inline-flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Post Your First Ad
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Wishlist */}
            {activeTab === 'wishlist' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Favorites
                </h2>

                {myWishlist && myWishlist.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {myWishlist.map((item) => (
                      <Link
                        key={item.id}
                        to={`/products/${item.product.id}`}
                        className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                      >
                        {item.product.images && item.product.images[0] ? (
                          <img
                            src={item.product.images[0].image_url}
                            alt={item.product.title}
                            className="w-full h-40 object-cover"
                          />
                        ) : (
                          <div className="w-full h-40 bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-400">No Image</span>
                          </div>
                        )}
                        <div className="p-4">
                          <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">
                            {item.product.title}
                          </h3>
                          <p className="text-lg font-bold text-primary-600">
                            {formatPrice(item.product.price)}
                          </p>
                          <div className="flex items-center text-sm text-gray-600 mt-2">
                            <MapPin className="h-4 w-4 mr-1" />
                            {item.product.city}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                    <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No favorites yet
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Save items you're interested in
                    </p>
                    <Link to="/" className="btn-primary">
                      Browse Products
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Chats */}
            {activeTab === 'chats' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Chats
                </h2>
                <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                  <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No chats yet
                  </h3>
                  <p className="text-gray-600">
                    Start chatting with sellers
                  </p>
                </div>
              </div>
            )}

            {/* Profile */}
            {activeTab === 'profile' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">
                    Profile
                  </h2>
                  <button
                    onClick={() => setEditingProfile(!editingProfile)}
                    className="btn-secondary"
                  >
                    {editingProfile ? 'Cancel' : 'Edit'}
                  </button>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  {editingProfile ? (
                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          City
                        </label>
                        <input
                          type="text"
                          value={profileData.city}
                          onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Location/Area
                        </label>
                        <input
                          type="text"
                          value={profileData.location}
                          onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Bio
                        </label>
                        <textarea
                          value={profileData.bio}
                          onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                          rows={4}
                          className="input-field resize-none"
                          placeholder="Tell buyers about yourself..."
                        />
                      </div>

                      <div className="flex gap-4">
                        <button type="submit" className="btn-primary">
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProfile(false)}
                          className="btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        {user?.profile_image ? (
                          <img
                            src={user.profile_image}
                            alt={user.name}
                            className="w-20 h-20 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-2xl font-bold text-primary-600">
                              {user?.name?.charAt(0) || 'U'}
                            </span>
                          </div>
                        )}
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{user?.name}</h3>
                          <p className="text-gray-600">{user?.email}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm text-gray-600">Phone</label>
                          <p className="font-medium text-gray-900">{user?.phone}</p>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">Location</label>
                          <p className="font-medium text-gray-900">
                            {user?.city}, {user?.location}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          user?.is_verified 
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {user?.is_verified ? '✓ Verified' : 'Unverified'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Settings */}
            {activeTab === 'settings' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Settings
                </h2>

                <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">
                      Account
                    </h3>
                    <div className="space-y-2">
                      <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 flex items-center justify-between">
                        <span>Change Password</span>
                        <span className="text-gray-400">→</span>
                      </button>
                      <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 flex items-center justify-between">
                        <span>Email Notifications</span>
                        <span className="text-gray-400">→</span>
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="font-semibold text-gray-900 mb-4">
                      Danger Zone
                    </h3>
                    <button className="w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
