import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Settings as SettingsIcon, UserPlus, Users, Shield, ArrowUp, ArrowDown } from 'lucide-react'

const FamilySettings = () => {
  const { user } = useAuth()
  const [familyData, setFamilyData] = useState(null)
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddAdmin, setShowAddAdmin] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')

  useEffect(() => {
    fetchData()
  }, [user])

  const fetchData = async () => {
    try {
      // Get family info from localStorage
      const storedFamily = localStorage.getItem('currentFamily')
      let familyName = 'My Family'
      let familyCode = user.family_code || 'N/A'
      
      if (storedFamily) {
        try {
          const familyData = JSON.parse(storedFamily)
          familyName = familyData.name || 'My Family'
          familyCode = familyData.family_code || user.family_code || 'N/A'
        } catch (e) {
          console.error('Error parsing stored family:', e)
        }
      }
      
      setFamilyData({ name: familyName, family_code: familyCode })
      
      // Fetch all family users if current user is Admin1
      if (user?.role === 'admin1') {
        try {
          const response = await api.get('/family/users')
          setAdmins(response.data || [])
        } catch (error) {
          console.error('Fetch users error:', error)
          // If error, show at least current user
          setAdmins([{ id: 'current', email: user.email, full_name: user.name || user.email, role: user.role }])
        }
      } else {
        // For non-admin1 users, just show current user
        setAdmins([{ id: 'current', email: user.email, full_name: user.name || user.email, role: user.role }])
      }
    } catch (error) {
      console.error('Fetch error:', error)
      toast.error('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  const handlePromoteUser = async (userId, newRole) => {
    try {
      await api.post(`/family/users/${userId}/promote?new_role=${newRole}`)
      toast.success(`User promoted to ${newRole} successfully`)
      fetchData()
    } catch (error) {
      console.error('Promote error:', error)
      toast.error(error.response?.data?.detail || 'Failed to promote user')
    }
  }

  const handleDemoteUser = async (userId) => {
    try {
      await api.post(`/family/users/${userId}/demote`)
      toast.success('User demoted to viewer successfully')
      fetchData()
    } catch (error) {
      console.error('Demote error:', error)
      toast.error(error.response?.data?.detail || 'Failed to demote user')
    }
  }

  const getRoleBadgeColor = (role) => {
    if (role === 'admin1') return 'bg-red-100 text-red-700'
    if (role === 'admin2' || role === 'admin3') return 'bg-blue-100 text-blue-700'
    return 'bg-gray-100 text-gray-700'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-3 mb-10">
          <div className="bg-gradient-to-br from-primary-100 to-purple-100 p-3 rounded-xl">
            <SettingsIcon className="h-8 w-8 text-primary-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Family Settings</h1>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Family Information</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-r from-primary-50 to-purple-50 p-5 rounded-xl border border-primary-100">
              <p className="text-sm font-semibold text-gray-600 mb-2">Family Name</p>
              <p className="text-xl font-bold text-gray-900">{familyData?.name}</p>
            </div>
            <div className="bg-gradient-to-r from-primary-50 to-purple-50 p-5 rounded-xl border border-primary-100">
              <p className="text-sm font-semibold text-gray-600 mb-2">Family Code</p>
              <p className="text-xl font-bold text-gray-900 font-mono">
                {familyData?.family_code}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold flex items-center space-x-2">
              <Users className="h-6 w-6" />
              <span>Family Members & Admins</span>
            </h2>
            {user?.role === 'admin1' && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Shield className="h-5 w-5 text-primary-600" />
                <span>Admin Management</span>
              </div>
            )}
          </div>

          {user?.role !== 'admin1' && (
            <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl">
              <p className="text-sm font-semibold text-yellow-800">
                Only Admin1 can manage family members and promote them to admin roles.
              </p>
            </div>
          )}

          <div className="space-y-3">
            {admins.map((admin) => (
              <div
                key={admin.id || admin.email}
                className="flex items-center justify-between p-5 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {admin.full_name || admin.name || admin.email}
                    {admin.email === user.email && (
                      <span className="ml-2 text-xs text-gray-500">(You)</span>
                    )}
                  </p>
                  <p className="text-sm text-gray-600">{admin.email}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(admin.role)}`}>
                    {admin.role}
                  </span>
                  {user?.role === 'admin1' && admin.role !== 'admin1' && (
                    <div className="flex items-center space-x-2">
                      {admin.role === 'viewer' && (
                        <>
                          <button
                            onClick={() => handlePromoteUser(admin.id, 'admin2')}
                            className="p-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                            title="Promote to Admin2"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handlePromoteUser(admin.id, 'admin3')}
                            className="p-2 bg-green-100 text-green-700 rounded hover:bg-green-200 transition"
                            title="Promote to Admin3"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      {(admin.role === 'admin2' || admin.role === 'admin3') && (
                        <button
                          onClick={() => handleDemoteUser(admin.id)}
                          className="p-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition"
                          title="Demote to Viewer"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {admins.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-2 text-gray-400" />
              <p>No family members found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FamilySettings

