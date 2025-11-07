import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { CreditCard, Calendar, CheckCircle } from 'lucide-react'

const FamilySubscription = () => {
  const { user } = useAuth()
  const [familyData, setFamilyData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFamilyData()
  }, [user])

  const fetchFamilyData = async () => {
    try {
      // Get family info from localStorage
      const storedFamily = localStorage.getItem('currentFamily')
      let plan = 'free'
      let planRenewalDate = null
      
      if (storedFamily) {
        try {
          const familyData = JSON.parse(storedFamily)
          plan = familyData.plan || 'free'
          planRenewalDate = familyData.plan_renewal_date || null
        } catch (e) {
          console.error('Error parsing stored family:', e)
        }
      }
      
      setFamilyData({ plan, plan_renewal_date: planRenewalDate })
    } catch (error) {
      console.error('Fetch error:', error)
      toast.error('Failed to load subscription data')
      setFamilyData({ plan: 'free', plan_renewal_date: null })
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    try {
      // This would integrate with Razorpay or Stripe
      // For now, we'll simulate it
      toast.success('Redirecting to payment gateway...')
      // In production, you would:
      // 1. Call backend to create payment order
      // 2. Initialize Razorpay/Stripe
      // 3. Handle payment success callback
    } catch (error) {
      console.error('Payment error:', error)
      toast.error('Failed to initiate payment')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const isPaid = familyData?.plan === 'paid'
  const isExpired = familyData?.plan === 'expired'
  const renewalDate = familyData?.plan_renewal_date
    ? new Date(familyData.plan_renewal_date)
    : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-3 mb-10">
          <div className="bg-gradient-to-br from-primary-100 to-purple-100 p-3 rounded-xl">
            <CreditCard className="h-8 w-8 text-primary-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Subscription</h1>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-10 border border-gray-100">
          <div className="text-center mb-10">
            <div className="mb-6">
              {isPaid ? (
                <div className="bg-gradient-to-br from-green-100 to-emerald-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="h-14 w-14 text-green-600" />
                </div>
              ) : (
                <div className="bg-gradient-to-br from-primary-100 to-purple-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto">
                  <CreditCard className="h-14 w-14 text-primary-600" />
                </div>
              )}
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">
              {isPaid ? 'Active Subscription' : 'Free Plan'}
            </h2>
            <p className="text-lg text-gray-600">
              {isPaid
                ? 'Your family tree is active'
                : 'Get unlimited access with a paid plan'}
            </p>
          </div>

          <div className="bg-gradient-to-r from-primary-50 to-purple-50 rounded-2xl p-6 mb-8 border border-primary-100">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">Current Plan</p>
                <p className={`text-2xl font-bold ${isPaid ? 'text-green-600' : 'text-gray-900'}`}>
                  {isPaid ? 'Paid Plan' : 'Free Plan'}
                </p>
              </div>
              {renewalDate && (
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-2 flex items-center space-x-2">
                    <Calendar className="h-5 w-5" />
                    <span>Renewal Date</span>
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {renewalDate.toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {!isPaid && (
            <div className="text-center mb-8">
              <div className="bg-gradient-to-br from-primary-50 via-purple-50 to-pink-50 rounded-2xl p-8 mb-6 border-2 border-primary-200">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Upgrade to Paid Plan
                </h3>
                <p className="text-5xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent mb-3">₹500/year</p>
                <p className="text-gray-600 mb-6 text-lg">
                  Keep your family tree active and access all features
                </p>
                <button
                  onClick={handlePayment}
                  className="bg-gradient-to-r from-primary-600 to-purple-600 text-white px-10 py-4 rounded-xl hover:shadow-2xl transition-all duration-300 font-bold text-lg transform hover:scale-105"
                >
                  Pay Now
                </button>
              </div>
            </div>
          )}

          <div className="mt-10 pt-8 border-t border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Plan Features</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl">
                <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                <span className="font-medium text-gray-700">Unlimited family members</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl">
                <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                <span className="font-medium text-gray-700">Family tree visualization</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl">
                <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                <span className="font-medium text-gray-700">Photo uploads</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl">
                <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                <span className="font-medium text-gray-700">Multiple admins</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FamilySubscription

