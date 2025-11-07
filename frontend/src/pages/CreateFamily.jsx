import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'
import { TreePine, Upload } from 'lucide-react'

const CreateFamily = () => {
  const { updateUser } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    logo: null,
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const user = JSON.parse(localStorage.getItem('user'))
      const response = await api.post('/family/create', {
        family_data: {
          name: formData.name,
          logo_url: null, // Handle logo upload separately if needed
        },
        user_email: user.email,
      })

      toast.success('Family created successfully!')
      // Store family info in localStorage for dashboard access
      localStorage.setItem('currentFamily', JSON.stringify({
        id: response.data.id,
        name: response.data.name,
        family_code: response.data.family_code,
        plan: 'free'
      }))
      
      // Update user context - backend returns admin1, admin2, or admin3
      const updatedUser = { 
        ...user, 
        family_id: response.data.id, 
        role: 'admin1', // Backend sets this to admin1
        isFirstTime: false,
        family_code: response.data.family_code
      }
      updateUser(updatedUser)
      // Small delay to ensure state is updated before navigation
      setTimeout(() => {
        navigate('/family/dashboard')
      }, 100)
    } catch (error) {
      console.error('Create family error:', error)
      toast.error(error.response?.data?.detail || 'Failed to create family')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
      </div>
      
      <div className="max-w-2xl mx-auto relative z-10">
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-10 border border-gray-200">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-primary-400 rounded-full blur-2xl opacity-50 animate-pulse"></div>
              <div className="bg-gradient-to-br from-primary-100 to-purple-100 p-4 rounded-2xl relative z-10">
                <TreePine className="h-16 w-16 text-primary-600" />
              </div>
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-center bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent mb-10">
            Create New Family
          </h2>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Family Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-5 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 text-lg"
                placeholder="Enter your family name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Family Logo (Optional)
              </label>
              <div className="mt-1 flex justify-center px-6 pt-8 pb-8 border-2 border-dashed border-gray-300 rounded-2xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-300 cursor-pointer">
                <div className="space-y-3 text-center">
                  <div className="bg-primary-100 w-16 h-16 rounded-xl flex items-center justify-center mx-auto">
                    <Upload className="h-8 w-8 text-primary-600" />
                  </div>
                  <div className="flex text-sm text-gray-600">
                    <label className="relative cursor-pointer bg-white rounded-md font-semibold text-primary-600 hover:text-primary-700 px-4 py-2 border border-primary-300 hover:border-primary-500 transition-all">
                      <span>Upload a file</span>
                      <input
                        type="file"
                        className="sr-only"
                        accept="image/*"
                        onChange={(e) =>
                          setFormData({ ...formData, logo: e.target.files[0] })
                        }
                      />
                    </label>
                    <p className="pl-3 py-2">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Creating...' : 'Create Family'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateFamily

