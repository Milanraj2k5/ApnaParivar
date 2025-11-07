import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'

// Pages
import Landing from './pages/Landing'
import ChooseFamily from './pages/ChooseFamily'
import CreateFamily from './pages/CreateFamily'
import JoinFamily from './pages/JoinFamily'
import SuperAdminDashboard from './pages/SuperAdmin/Dashboard'
import FamilyDashboard from './pages/Family/Dashboard'
import FamilyTree from './pages/Family/Tree'
import FamilyMembers from './pages/Family/Members'
import FamilyRequests from './pages/Family/Requests'
import FamilySettings from './pages/Family/Settings'
import FamilySubscription from './pages/Family/Subscription'

const AppRoutes = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        
        <Route
          path="/choose-family"
          element={
            user ? <ChooseFamily /> : <Navigate to="/" replace />
          }
        />
        
        <Route
          path="/create-family"
          element={
            <ProtectedRoute>
              <CreateFamily />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/join-family"
          element={
            <ProtectedRoute>
              <JoinFamily />
            </ProtectedRoute>
          }
        />

        {/* SuperAdmin Routes */}
        <Route
          path="/superadmin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['superadmin']}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Family Routes */}
        <Route
          path="/family/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <FamilyDashboard />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/family/tree"
          element={
            <ProtectedRoute allowedRoles={['admin', 'viewer']}>
              <FamilyTree />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/family/members"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <FamilyMembers />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/family/requests"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <FamilyRequests />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/family/settings"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <FamilySettings />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/family/subscription"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <FamilySubscription />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster position="top-right" />
    </AuthProvider>
  )
}

export default App

