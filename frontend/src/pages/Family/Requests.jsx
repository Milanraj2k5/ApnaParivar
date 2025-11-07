import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Check, X, UserPlus } from 'lucide-react'

const FamilyRequests = () => {
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRequests()
  }, [user])

  const fetchRequests = async () => {
    try {
      const response = await api.get('/family/requests/pending')
      console.log('Requests response:', response.data) // Debug log
      setRequests(response.data || [])
    } catch (error) {
      console.error('Fetch error:', error)
      console.error('Error details:', error.response?.data) // Debug log
      toast.error(error.response?.data?.detail || 'Failed to load requests')
      setRequests([])
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (requestId) => {
    try {
      const response = await api.post(`/family/requests/${requestId}/action`, {
        action: 'approve',
      })
      console.log('Approve response:', response.data) // Debug log
      toast.success(response.data?.message || 'Request approved and user added to family members')
      // Refresh requests list
      setTimeout(() => {
        fetchRequests()
      }, 300)
    } catch (error) {
      console.error('Approve error:', error)
      console.error('Error details:', error.response?.data) // Debug log
      toast.error(error.response?.data?.detail || 'Failed to approve request')
    }
  }

  const handleReject = async (requestId) => {
    try {
      await api.post(`/family/requests/${requestId}/action`, {
        action: 'reject',
      })
      toast.success('Request rejected')
      fetchRequests()
    } catch (error) {
      console.error('Reject error:', error)
      toast.error(error.response?.data?.detail || 'Failed to reject request')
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
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-3 mb-10">
          <div className="bg-gradient-to-br from-primary-100 to-purple-100 p-3 rounded-xl">
            <UserPlus className="h-8 w-8 text-primary-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Join Requests</h1>
        </div>

        {requests.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-16 text-center border border-gray-100">
            <div className="bg-gradient-to-br from-primary-100 to-purple-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <UserPlus className="h-12 w-12 text-primary-600" />
            </div>
            <p className="text-xl font-semibold text-gray-700">No pending requests</p>
            <p className="text-sm text-gray-500 mt-2">All join requests have been processed</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-2xl p-6 flex items-center justify-between border border-gray-100 hover:border-primary-300 transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {request.requester_email}
                  </h3>
                  <p className="text-sm text-gray-500 flex items-center space-x-2">
                    <span>Requested on {request.created_at ? new Date(request.created_at).toLocaleDateString() : 'N/A'}</span>
                  </p>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleApprove(request.id)}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-300 flex items-center space-x-2 font-semibold transform hover:scale-105"
                  >
                    <Check className="h-5 w-5" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => handleReject(request.id)}
                    className="bg-gradient-to-r from-red-600 to-pink-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-300 flex items-center space-x-2 font-semibold transform hover:scale-105"
                  >
                    <X className="h-5 w-5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default FamilyRequests

