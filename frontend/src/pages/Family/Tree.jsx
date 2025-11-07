import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { TreePine, User, Lock } from 'lucide-react'

const FamilyTree = () => {
  const { user } = useAuth()
  const [treeData, setTreeData] = useState([])
  const [loading, setLoading] = useState(true)
  const isViewer = user?.role === 'viewer'

  useEffect(() => {
    if (user?.family_id) {
      fetchTreeData()
    }
  }, [user])

  const fetchTreeData = async () => {
    try {
      const response = await api.get('/family/tree')
      console.log('Tree response:', response.data) // Debug log
      console.log('Tree nodes:', response.data.nodes) // Debug log
      // Backend returns {nodes, edges} with relationship_to_user in each node's data
      const nodes = response.data.nodes || []
      // Log each node's relationship
      nodes.forEach(node => {
        console.log(`Node ${node.id}: ${node.data?.name} - Relationship: ${node.data?.relationship_to_user}`)
      })
      setTreeData(nodes)
    } catch (error) {
      console.error('Fetch error:', error)
      console.error('Error details:', error.response?.data) // Debug log
      toast.error(error.response?.data?.detail || 'Failed to load family tree')
      setTreeData([])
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
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-primary-100 to-purple-100 p-3 rounded-xl">
                <TreePine className="h-8 w-8 text-primary-600" />
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Family Tree</h1>
            </div>
            {isViewer && (
              <div className="flex items-center space-x-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full border border-yellow-200">
                <Lock className="h-5 w-5" />
                <span className="text-sm font-semibold">Read Only</span>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-600 italic font-medium">
            Relationships shown are from your perspective
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-100">
          {treeData.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-gradient-to-br from-primary-100 to-purple-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <TreePine className="h-12 w-12 text-primary-600" />
              </div>
              <p className="text-xl font-semibold text-gray-700 mb-2">No members in the family tree yet.</p>
              {!isViewer && (
                <p className="text-sm text-gray-500">
                  Add members from the Members page to build your tree.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {treeData.map((node) => {
                const member = node.data || {}
                return (
                  <div
                    key={node.id}
                    className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 bg-white hover:border-primary-300 transform hover:-translate-y-1"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
                        <User className="h-8 w-8 text-primary-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{member.name || 'Unknown'}</h3>
                        {member.relationship_to_user && member.relationship_to_user !== "Family Member" ? (
                          <div className="mt-2">
                            <p className="text-xs text-gray-500 mb-1">Relationship to you:</p>
                            <p className="text-sm font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded inline-block">
                              {member.relationship_to_user}
                            </p>
                          </div>
                        ) : member.relationship_to_user === "You" ? (
                          <div className="mt-2">
                            <p className="text-xs text-gray-500 mb-1">This is:</p>
                            <p className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-1 rounded inline-block">
                              You
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 mt-2">Family Member</p>
                        )}
                        {member.gender && (
                          <p className="text-sm text-gray-600 mt-1">{member.gender}</p>
                        )}
                        {member.dob && (
                          <p className="text-xs text-gray-500 mt-1">
                            DOB: {member.dob ? new Date(member.dob).toLocaleDateString() : 'N/A'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>
            Note: This is a simplified tree view. A more advanced visual tree with relationships
            can be implemented with libraries like React D3 Tree or Cytoscape.js
          </p>
        </div>
      </div>
    </div>
  )
}

export default FamilyTree

