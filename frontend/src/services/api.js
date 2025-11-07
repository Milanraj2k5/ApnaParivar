import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add user email to requests (backend uses email-based auth)
api.interceptors.request.use((config) => {
  const user = localStorage.getItem('user')
  
  // Add email to query params for endpoints that require it
  if (user) {
    try {
      const userData = JSON.parse(user)
      if (userData.email) {
        if (!config.params) {
          config.params = {}
        }
        // Backend expects user_email for some endpoints, email for others, admin_email for admin endpoints
        // Add all three to ensure compatibility
        config.params.email = userData.email
        config.params.user_email = userData.email
        config.params.admin_email = userData.email
      }
    } catch (e) {
      console.error('Error parsing user data:', e)
    }
  }
  
  return config
})

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log all API errors for debugging
    if (error.response) {
      console.error('API Error:', {
        status: error.response.status,
        data: error.response.data,
        url: error.config?.url,
      })
    } else if (error.request) {
      console.error('Network Error:', error.request)
    } else {
      console.error('Error:', error.message)
    }
    return Promise.reject(error)
  }
)

export default api

