import { useState, useEffect } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Users, DollarSign, Building2, TrendingUp } from 'lucide-react'

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState({
    total_families: 0,
    total_members: 0,
    total_revenue: 0,
  })
  const [families, setFamilies] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      console.log('Fetching SuperAdmin dashboard data...') // Debug log
      const [statsRes, familiesRes] = await Promise.all([
        api.get('/superadmin/dashboard'),
        api.get('/superadmin/families'),
      ])
      console.log('Stats response:', statsRes.data) // Debug log
      console.log('Families response:', familiesRes.data) // Debug log
      
      if (statsRes.data) {
        setStats({
          total_families: statsRes.data.total_families || 0,
          total_members: statsRes.data.total_members_platform || 0,
          total_revenue: statsRes.data.estimated_annual_revenue || 0,
        })
      }
      
      if (familiesRes.data) {
        setFamilies(familiesRes.data || [])
      }
    } catch (error) {
      console.error('Fetch error:', error)
      console.error('Error details:', error.response?.data) // Debug log
      console.error('Error status:', error.response?.status) // Debug log
      toast.error(error.response?.data?.detail || 'Failed to load dashboard data')
      // Set default values on error
      setStats({ total_families: 0, total_members: 0, total_revenue: 0 })
      setFamilies([])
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
        <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent mb-10">SuperAdmin Dashboard</h1>

        <div className="mb-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 p-2">
          <nav className="flex space-x-2">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 ${
                activeTab === 'overview'
                  ? 'bg-gradient-to-r from-primary-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('families')}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 ${
                activeTab === 'families'
                  ? 'bg-gradient-to-r from-primary-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Families
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 ${
                activeTab === 'payments'
                  ? 'bg-gradient-to-r from-primary-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Payments
            </button>
          </nav>
        </div>

        {activeTab === 'overview' && (
          <>
            <div className="grid md:grid-cols-3 gap-6 mb-10">
              <div className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-2xl p-6 transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-primary-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Families</p>
                    <p className="text-4xl font-extrabold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent mt-2">
                      {stats.total_families}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-primary-100 to-primary-200 p-4 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <Building2 className="h-10 w-10 text-primary-600" />
                  </div>
                </div>
              </div>

              <div className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-2xl p-6 transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-green-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Members</p>
                    <p className="text-4xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mt-2">
                      {stats.total_members}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-green-100 to-green-200 p-4 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <Users className="h-10 w-10 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-2xl p-6 transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 hover:border-yellow-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Revenue</p>
                    <p className="text-4xl font-extrabold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent mt-2">
                      ₹{stats.total_revenue?.toLocaleString() || 0}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-100 to-orange-200 p-4 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <DollarSign className="h-10 w-10 text-yellow-600" />
                  </div>
                </div>
              </div>
            </div>
            
            {stats.total_families === 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-16 text-center border border-gray-100">
                <div className="bg-gradient-to-br from-primary-100 to-purple-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Building2 className="h-12 w-12 text-primary-600" />
                </div>
                <p className="text-xl font-semibold text-gray-700 mb-2">No families yet</p>
                <p className="text-sm text-gray-500">Families will appear here once users create them.</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'families' && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-primary-50 to-purple-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Family Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Admin1 Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Members
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {families.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center">
                      <div className="bg-gradient-to-br from-primary-100 to-purple-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Building2 className="h-10 w-10 text-primary-600" />
                      </div>
                      <p className="text-gray-600 font-semibold">No families found</p>
                      <p className="text-sm text-gray-500 mt-1">Families will appear here once users create them.</p>
                    </td>
                  </tr>
                ) : (
                  families.map((family) => (
                    <tr key={family.id} className="hover:bg-gradient-to-r hover:from-primary-50 hover:to-purple-50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {family.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {family.admin1_email || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-700">
                        {family.total_members || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {family.creation_date ? new Date(family.creation_date).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full border ${
                            family.subscription_status === 'Paid/Active (Free Year)' || family.subscription_status === 'paid'
                              ? 'bg-green-100 text-green-700 border-green-200'
                              : family.subscription_status === 'Expired (Due)' || family.subscription_status === 'expired'
                              ? 'bg-red-100 text-red-700 border-red-200'
                              : 'bg-gray-100 text-gray-700 border-gray-200'
                          }`}
                        >
                          {family.subscription_status || 'Free'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-12 text-center border border-gray-100">
            <div className="bg-gradient-to-br from-primary-100 to-purple-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <DollarSign className="h-12 w-12 text-primary-600" />
            </div>
            <p className="text-xl font-semibold text-gray-700">Payment management features coming soon...</p>
            <p className="text-sm text-gray-500 mt-2">This section will allow you to manage subscriptions and payments.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default SuperAdminDashboard

