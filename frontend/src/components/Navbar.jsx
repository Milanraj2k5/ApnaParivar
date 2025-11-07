import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, Home, Users, TreePine, Settings, CreditCard } from 'lucide-react'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (!user) return null

  return (
    <nav className="bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="relative">
                <div className="absolute inset-0 bg-primary-200 rounded-lg blur opacity-50 group-hover:opacity-75 transition-opacity"></div>
                <TreePine className="h-8 w-8 text-primary-600 relative transform group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Apna Parivar</span>
            </Link>

            {user.role === 'superadmin' && (
              <Link
                to="/superadmin/dashboard"
                className="flex items-center space-x-1 text-gray-700 hover:text-primary-600"
              >
                <Home className="h-5 w-5" />
                <span>Dashboard</span>
              </Link>
            )}

            {(user.role === 'admin' || user.role === 'admin1' || user.role === 'admin2' || user.role === 'admin3') && (
              <>
                <Link
                  to="/family/dashboard"
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-all duration-200 font-medium"
                >
                  <Home className="h-5 w-5" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  to="/family/members"
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-all duration-200 font-medium"
                >
                  <Users className="h-5 w-5" />
                  <span>Members</span>
                </Link>
                <Link
                  to="/family/tree"
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-all duration-200 font-medium"
                >
                  <TreePine className="h-5 w-5" />
                  <span>Tree</span>
                </Link>
                <Link
                  to="/family/requests"
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-all duration-200 font-medium"
                >
                  <Users className="h-5 w-5" />
                  <span>Requests</span>
                </Link>
                <Link
                  to="/family/settings"
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-all duration-200 font-medium"
                >
                  <Settings className="h-5 w-5" />
                  <span>Settings</span>
                </Link>
                <Link
                  to="/family/subscription"
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-all duration-200 font-medium"
                >
                  <CreditCard className="h-5 w-5" />
                  <span>Subscription</span>
                </Link>
              </>
            )}

            {user.role === 'viewer' && (
              <Link
                to="/family/tree"
                className="flex items-center space-x-1 text-gray-700 hover:text-primary-600"
              >
                <TreePine className="h-5 w-5" />
                <span>Family Tree</span>
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">
              {user.name || user.email}
            </span>
            <span className="px-3 py-1 text-xs font-semibold bg-gradient-to-r from-primary-100 to-purple-100 text-primary-700 rounded-full border border-primary-200">
              {user.role}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-700 hover:text-red-600 hover:bg-red-50 transition-all duration-200 font-medium"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

