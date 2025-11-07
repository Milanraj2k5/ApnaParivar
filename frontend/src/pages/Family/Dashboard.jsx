import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Users, TreePine, UserPlus, CreditCard, Calendar } from 'lucide-react'

const FamilyDashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [familyData, setFamilyData] = useState(null)
  const [stats, setStats] = useState({
    total_members: 0,
    pending_requests: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.family_id) {
      fetchFamilyData()
    }
  }, [user])

  const fetchFamilyData = async () => {
    try {
      // Fetch family information from backend
      const [familyRes, membersRes] = await Promise.all([
        api.get('/family/info'),
        api.get('/family/members')
      ])
      
      const familyInfo = familyRes.data
      const members = membersRes.data || []
      
      // Calculate stats from members
      setStats({
        total_members: members.length,
        pending_requests: 0, // Will fetch separately
      })
      
      // Fetch pending requests (only if admin)
      try {
        const requestsRes = await api.get('/family/requests/pending')
        setStats(prev => ({ ...prev, pending_requests: requestsRes.data.length || 0 }))
      } catch (e) {
        // Requests endpoint might fail if no admin, that's ok
        console.log('Requests fetch failed (expected if not admin):', e)
      }
      
      // Set family data from backend response
      setFamilyData({ 
        name: familyInfo.name || 'My Family', 
        family_code: familyInfo.family_code || 'N/A', 
        plan: familyInfo.is_subscribed ? 'paid' : 'free',
        created_at: familyInfo.plan_renewal_date ? 
          new Date(new Date(familyInfo.plan_renewal_date).getTime() - 365 * 24 * 60 * 60 * 1000).toISOString() : 
          null, // Calculate creation date from renewal date (1 year before)
        plan_renewal_date: familyInfo.plan_renewal_date || null
      })
      
      // Also update localStorage for consistency
      localStorage.setItem('currentFamily', JSON.stringify({
        id: familyInfo.id,
        name: familyInfo.name,
        family_code: familyInfo.family_code,
        plan: familyInfo.is_subscribed ? 'paid' : 'free',
        plan_renewal_date: familyInfo.plan_renewal_date
      }))
      
    } catch (error) {
      console.error('Fetch error:', error)
      console.error('Error details:', error.response?.data)
      
      // Fallback to localStorage if API fails
      const storedFamily = localStorage.getItem('currentFamily')
      if (storedFamily) {
        try {
          const familyData = JSON.parse(storedFamily)
          setFamilyData({
            name: familyData.name || 'My Family',
            family_code: familyData.family_code || 'N/A',
            plan: familyData.plan || 'free',
            created_at: null,
            plan_renewal_date: familyData.plan_renewal_date || null
          })
        } catch (e) {
          console.error('Error parsing stored family:', e)
          setFamilyData({ name: 'My Family', family_code: 'N/A', plan: 'free' })
        }
      } else {
        toast.error(error.response?.data?.detail || 'Failed to load family data')
        setFamilyData({ name: 'My Family', family_code: 'N/A', plan: 'free' })
      }
    } finally {
      setLoading(false)
    }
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
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent mb-3">
            {familyData?.name || 'Family Dashboard'}
          </h1>
          <p className="text-lg text-gray-600 font-medium">Welcome back, {user?.name || user?.email}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div
            onClick={() => navigate('/family/members')}
            className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl p-6 cursor-pointer transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-primary-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Members</p>
                <p className="text-4xl font-extrabold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent mt-2">
                  {stats.total_members}
                </p>
              </div>
              <div className="bg-gradient-to-br from-primary-100 to-primary-200 p-4 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Users className="h-10 w-10 text-primary-600" />
              </div>
            </div>
          </div>

          <div
            onClick={() => navigate('/family/requests')}
            className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl p-6 cursor-pointer transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-orange-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Pending Requests</p>
                <p className="text-4xl font-extrabold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mt-2">
                  {stats.pending_requests}
                </p>
              </div>
              <div className="bg-gradient-to-br from-orange-100 to-orange-200 p-4 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <UserPlus className="h-10 w-10 text-orange-600" />
              </div>
            </div>
          </div>

          <div
            onClick={() => navigate('/family/tree')}
            className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl p-6 cursor-pointer transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-green-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Family Tree</p>
                <p className="text-xl font-bold text-gray-900 mt-2">
                  View Tree
                </p>
              </div>
              <div className="bg-gradient-to-br from-green-100 to-green-200 p-4 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <TreePine className="h-10 w-10 text-green-600" />
              </div>
            </div>
          </div>

          <div
            onClick={() => navigate('/family/subscription')}
            className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl p-6 cursor-pointer transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-blue-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Subscription</p>
                <p className="text-xl font-bold text-gray-900 mt-2">
                  {familyData?.plan === 'paid' ? 'Paid' : 'Free'}
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-4 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <CreditCard className="h-10 w-10 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <Calendar className="h-6 w-6 text-primary-600" />
            <span>Family Information</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-r from-primary-50 to-purple-50 p-4 rounded-xl border border-primary-100">
              <p className="text-sm font-semibold text-gray-600 mb-2">Family Code</p>
              <p className="text-xl font-bold text-gray-900 font-mono">
                {familyData?.family_code || 'N/A'}
              </p>
            </div>
            <div className="bg-gradient-to-r from-primary-50 to-purple-50 p-4 rounded-xl border border-primary-100">
              <p className="text-sm font-semibold text-gray-600 mb-2">Created</p>
              <p className="text-xl font-bold text-gray-900">
                {familyData?.created_at
                  ? new Date(familyData.created_at).toLocaleDateString()
                  : 'N/A'}
              </p>
            </div>
            <div className="bg-gradient-to-r from-primary-50 to-purple-50 p-4 rounded-xl border border-primary-100">
              <p className="text-sm font-semibold text-gray-600 mb-2">Subscription Status</p>
              <p className={`text-xl font-bold ${familyData?.plan === 'paid' ? 'text-green-600' : 'text-gray-900'}`}>
                {familyData?.plan === 'paid' ? 'Paid' : 'Free'}
              </p>
            </div>
            <div className="bg-gradient-to-r from-primary-50 to-purple-50 p-4 rounded-xl border border-primary-100">
              <p className="text-sm font-semibold text-gray-600 mb-2">Renewal Date</p>
              <p className="text-xl font-bold text-gray-900">
                {familyData?.plan_renewal_date
                  ? new Date(familyData.plan_renewal_date).toLocaleDateString()
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FamilyDashboard

