import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  // Normalize roles - backend returns admin1, admin2, admin3 but frontend checks for 'admin'
  const normalizeRole = (role) => {
    if (role && role.startsWith('admin')) {
      return 'admin'
    }
    return role
  }

  const userRole = normalizeRole(user.role)
  const normalizedAllowedRoles = allowedRoles.map(role => 
    role === 'admin' ? ['admin', 'admin1', 'admin2', 'admin3'] : [role]
  ).flat()

  if (allowedRoles.length > 0 && !normalizedAllowedRoles.includes(userRole) && !normalizedAllowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Unauthorized</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
          <p className="text-sm text-gray-500 mt-2">Your role: {user.role}</p>
        </div>
      </div>
    )
  }

  return children
}

export default ProtectedRoute

