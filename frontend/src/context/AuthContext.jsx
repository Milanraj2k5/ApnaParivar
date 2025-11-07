import { createContext, useContext, useState, useEffect } from 'react'
import { signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from '../config/firebase'
import api from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    }
    setLoading(false)
  }, [])

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user

      // Backend expects email and full_name, not id_token
      const response = await api.post('/auth/google', {
        email: user.email,
        full_name: user.displayName || null,
      })

      const authData = response.data
      const userData = {
        email: authData.email,
        name: authData.full_name || authData.email,
        role: authData.role,
        family_id: authData.family_id || null,
        isFirstTime: authData.is_first_time || authData.isFirstTime || false,
      }

      // Store user data (no token needed for now, backend uses email-based auth)
      localStorage.setItem('user', JSON.stringify(userData))

      setUser(userData)

      return {
        role: authData.role,
        family_id: authData.family_id || null,
        isFirstTime: authData.is_first_time || authData.isFirstTime || false,
      }
    } catch (error) {
      console.error('Login error:', error)
      toast.error(error.response?.data?.detail || 'Login failed')
      throw error
    }
  }

  const updateUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = async () => {
    try {
      await signOut(auth)
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
      toast.success('Logged out successfully')
    } catch (error) {
      console.error('Logout error:', error)
      toast.error('Logout failed')
    }
  }

  return (
    <AuthContext.Provider value={{ user, loginWithGoogle, logout, loading, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

