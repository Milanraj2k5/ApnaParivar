import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'
import { LogIn, Search } from 'lucide-react'

const JoinFamily = () => {
  const { updateUser } = useAuth()
  const [familyCode, setFamilyCode] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const user = JSON.parse(localStorage.getItem('user'))
      const response = await api.post('/family/join', {
        family_code: familyCode,
        requester_email: user.email,
      })

      if (response.data.status === 'approved_auto_join') {
        toast.success('Successfully joined the family!')
        // Update user context
        const updatedUser = { ...user, role: 'viewer', isFirstTime: false }
        updateUser(updatedUser)
        setTimeout(() => {
          navigate('/family/tree')
        }, 100)
      } else {
        toast.success('Join request sent! Waiting for admin approval.')
        navigate('/')
      }
    } catch (error) {
      console.error('Join family error:', error)
      toast.error(error.response?.data?.detail || 'Failed to join family')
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
                <LogIn className="h-16 w-16 text-primary-600" />
              </div>
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-center bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent mb-10">
            Join Existing Family
          </h2>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Family Code or Family Name *
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <Search className="h-6 w-6 text-gray-400" />
                </div>
                <input
                  type="text"
                  required
                  value={familyCode}
                  onChange={(e) => setFamilyCode(e.target.value)}
                  className="w-full pl-14 pr-5 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 text-lg"
                  placeholder="Enter family code or name"
                />
              </div>
              <p className="mt-3 text-sm text-gray-500 bg-blue-50 p-3 rounded-lg border border-blue-200">
                💡 Ask the family admin for the family code
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Processing...' : 'Join Family'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default JoinFamily

