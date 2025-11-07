import { useNavigate } from 'react-router-dom'
import { Users, Plus, LogIn } from 'lucide-react'

const ChooseFamily = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
      </div>
      
      <div className="max-w-2xl w-full relative z-10">
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-10 border border-gray-200">
          <h2 className="text-4xl md:text-5xl font-extrabold text-center bg-gradient-to-r from-primary-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Welcome to Apna Parivar!
          </h2>
          <p className="text-center text-lg text-gray-600 mb-10 font-medium">
            Choose how you'd like to get started
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <button
              onClick={() => navigate('/create-family')}
              className="bg-gradient-to-r from-primary-600 to-purple-600 text-white p-10 rounded-2xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-2 group border-2 border-transparent hover:border-primary-400"
            >
              <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Plus className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Create New Family</h3>
              <p className="text-sm text-primary-100 leading-relaxed">
                Start your own family tree and become the admin
              </p>
            </button>

            <button
              onClick={() => navigate('/join-family')}
              className="bg-white text-gray-900 border-2 border-primary-300 p-10 rounded-2xl hover:bg-gradient-to-br hover:from-primary-50 hover:to-purple-50 transition-all duration-300 shadow-lg hover:shadow-2xl group transform hover:scale-105 hover:-translate-y-2"
            >
              <div className="bg-primary-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-200 group-hover:scale-110 transition-all duration-300">
                <LogIn className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-gray-900">Join Existing Family</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Join a family tree using a family code or name
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChooseFamily

