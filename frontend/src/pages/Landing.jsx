import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { TreePine, Users, Shield, Heart } from 'lucide-react'
import toast from 'react-hot-toast'

const Landing = () => {
  const { loginWithGoogle, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      if (user.isFirstTime) {
        navigate('/choose-family')
      } else if (user.role === 'superadmin') {
        navigate('/superadmin/dashboard')
      } else if (user.role === 'admin' || user.role === 'admin1' || user.role === 'admin2' || user.role === 'admin3') {
        navigate('/family/dashboard')
      } else if (user.role === 'viewer') {
        navigate('/family/tree')
      }
    }
  }, [user, navigate])

  const handleLogin = async () => {
    try {
      const result = await loginWithGoogle()
      const { role, family_id, isFirstTime } = result

      if (isFirstTime) {
        navigate('/choose-family')
      } else if (role === 'superadmin') {
        navigate('/superadmin/dashboard')
      } else if (role === 'admin' || role === 'admin1' || role === 'admin2' || role === 'admin3') {
        navigate('/family/dashboard')
      } else if (role === 'viewer') {
        navigate('/family/tree')
      }
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-8 animate-fade-in">
            <div className="relative">
              <div className="absolute inset-0 bg-primary-400 rounded-full blur-2xl opacity-50 animate-pulse"></div>
              <TreePine className="h-24 w-24 text-primary-600 relative z-10 transform hover:scale-110 transition-transform duration-300" />
            </div>
          </div>
          <h1 className="text-6xl md:text-7xl font-extrabold bg-gradient-to-r from-primary-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6 animate-fade-in-up">
            Apna Parivar
          </h1>
          <p className="text-2xl md:text-3xl text-gray-700 mb-12 font-light animate-fade-in-up animation-delay-200">
            Build and manage your family tree with ease
          </p>

          <button
            onClick={handleLogin}
            className="group bg-gradient-to-r from-primary-600 to-purple-600 text-white px-10 py-4 rounded-xl shadow-2xl hover:shadow-primary-500/50 transition-all duration-300 flex items-center space-x-3 mx-auto transform hover:scale-105 hover:-translate-y-1 font-semibold text-lg animate-fade-in-up animation-delay-400"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="font-semibold">Login with Google</span>
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="group bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-primary-300 animate-fade-in-up animation-delay-600">
            <div className="bg-gradient-to-br from-primary-100 to-primary-200 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Users className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Family Members</h3>
            <p className="text-gray-600 leading-relaxed">
              Add and manage all your family members with photos and details
            </p>
          </div>

          <div className="group bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-primary-300 animate-fade-in-up animation-delay-800">
            <div className="bg-gradient-to-br from-green-100 to-green-200 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <TreePine className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Family Tree</h3>
            <p className="text-gray-600 leading-relaxed">
              Visualize your family relationships in an interactive tree
            </p>
          </div>

          <div className="group bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-primary-300 animate-fade-in-up animation-delay-1000">
            <div className="bg-gradient-to-br from-purple-100 to-purple-200 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Secure & Private</h3>
            <p className="text-gray-600 leading-relaxed">
              Your family data is secure with role-based access control
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Landing

