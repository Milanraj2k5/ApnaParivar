import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Plus, Edit, Trash2, User } from 'lucide-react'

const FamilyMembers = () => {
  const { user } = useAuth()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingMember, setEditingMember] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    gender: 'Male',
    date_of_birth: '',
    photo: null,
    photo_url: null, // For preview and existing photo
    father_id: null,
    mother_id: null,
    spouse_id: null,
    hobbies: '',
    education: '',
    job: '',
  })

  useEffect(() => {
    if (user?.family_id) {
      fetchMembers()
    }
  }, [user])

  const fetchMembers = async () => {
    try {
      const response = await api.get('/family/members')
      console.log('Members response:', response.data) // Debug log
      setMembers(response.data || [])
    } catch (error) {
      console.error('Fetch error:', error)
      console.error('Error details:', error.response?.data) // Debug log
      toast.error(error.response?.data?.detail || 'Failed to load members')
      setMembers([])
    } finally {
      setLoading(false)
    }
  }

  const convertImageToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result)
      reader.onerror = (error) => reject(error)
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      let photoUrl = formData.photo_url // Keep existing photo if no new one selected
      
      // If a new photo is selected, convert it to base64
      if (formData.photo) {
        try {
          photoUrl = await convertImageToBase64(formData.photo)
        } catch (error) {
          console.error('Error converting image:', error)
          toast.error('Failed to process image. Please try again.')
          return
        }
      }

      const memberData = {
        name: formData.name,
        gender: formData.gender,
        date_of_birth: formData.date_of_birth || null,
        photo_url: photoUrl,
        is_alive: true,
        father_id: formData.father_id ? parseInt(formData.father_id) : null,
        mother_id: formData.mother_id ? parseInt(formData.mother_id) : null,
        spouse_id: formData.spouse_id ? parseInt(formData.spouse_id) : null,
        extra_details: {
          hobbies: formData.hobbies || null,
          education: formData.education || null,
          job: formData.job || null,
        }
      }

      if (editingMember) {
        const response = await api.put(`/family/members/${editingMember.id}`, memberData)
        console.log('Update response:', response.data) // Debug log
        toast.success('Member updated successfully')
      } else {
        const response = await api.post('/family/members', memberData)
        console.log('Create response:', response.data) // Debug log
        toast.success('Member added successfully')
      }
      setShowModal(false)
      setFormData({ name: '', gender: 'Male', date_of_birth: '', photo: null, photo_url: null, father_id: null, mother_id: null, spouse_id: null, hobbies: '', education: '', job: '' })
      setEditingMember(null)
      // Small delay to ensure backend has processed
      setTimeout(() => {
        fetchMembers()
      }, 300)
    } catch (error) {
      console.error('Submit error:', error)
      console.error('Error details:', error.response?.data) // Debug log
      toast.error(error.response?.data?.detail || 'Failed to save member')
    }
  }

  const handleEdit = (member) => {
    setEditingMember(member)
    const extraDetails = member.extra_details || member.extra_details_json || {}
    setFormData({
      name: member.name,
      gender: member.gender || 'Male',
      date_of_birth: member.date_of_birth || '',
      photo: null, // New photo selection
      photo_url: member.photo_url || null, // Existing photo URL
      father_id: member.father_id || null,
      mother_id: member.mother_id || null,
      spouse_id: member.spouse_id || null,
      hobbies: extraDetails.hobbies || '',
      education: extraDetails.education || '',
      job: extraDetails.job || '',
    })
    setShowModal(true)
  }

  const handleDelete = async (memberId) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return

    try {
      await api.delete(`/family/members/${memberId}`)
      toast.success('Member deleted successfully')
      fetchMembers()
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('Failed to delete member')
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
            <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Family Members</h1>
            {user?.role !== 'viewer' && (
              <button
                onClick={() => {
                  setShowModal(true)
                  setEditingMember(null)
                  setFormData({ name: '', gender: 'Male', date_of_birth: '', photo: null, photo_url: null, father_id: null, mother_id: null, spouse_id: null, hobbies: '', education: '', job: '' })
                }}
                className="bg-gradient-to-r from-primary-600 to-purple-600 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2 font-semibold transform hover:scale-105"
              >
                <Plus className="h-5 w-5" />
                <span>Add Member</span>
              </button>
            )}
          </div>
          <p className="text-sm text-gray-600 italic font-medium">
            Relationships shown are from your perspective
          </p>
        </div>

        {members.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-16 text-center border border-gray-100">
            <div className="bg-gradient-to-br from-primary-100 to-purple-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="h-12 w-12 text-primary-600" />
            </div>
            <p className="text-xl font-semibold text-gray-700 mb-2">No family members yet</p>
            <p className="text-sm text-gray-500">Click "Add Member" to add your first family member</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((member) => (
              <div key={member.id} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 border border-gray-100 hover:border-primary-300 transform hover:-translate-y-1">
                <div className="flex items-center space-x-4 mb-4">
                  {member.photo_url ? (
                    <img
                      src={member.photo_url}
                      alt={member.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
                      <User className="h-8 w-8 text-primary-600" />
                    </div>
                  )}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
                  <p className="text-sm text-gray-600">{member.gender || 'N/A'}</p>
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
                  ) : null}
                  {(member.father_id || member.mother_id || member.spouse_id) && (
                    <div className="text-xs text-gray-500 mt-1">
                      {member.father_id && `Father: ${members.find(m => m.id === member.father_id)?.name || 'N/A'}`}
                      {member.mother_id && ` | Mother: ${members.find(m => m.id === member.mother_id)?.name || 'N/A'}`}
                      {member.spouse_id && ` | Spouse: ${members.find(m => m.id === member.spouse_id)?.name || 'N/A'}`}
                    </div>
                  )}
                  {/* Display Children (Sons/Daughters) */}
                  {(() => {
                    const children = members.filter(m => m.father_id === member.id || m.mother_id === member.id)
                    if (children.length > 0) {
                      return (
                        <div className="text-xs text-gray-500 mt-1">
                          {children.map((child, idx) => (
                            <span key={child.id}>
                              {idx > 0 && ', '}
                              {child.gender === 'Male' ? 'Son' : child.gender === 'Female' ? 'Daughter' : 'Child'}: {child.name}
                            </span>
                          ))}
                        </div>
                      )
                    }
                    return null
                  })()}
                  {/* Display Hobbies, Education, Job */}
                  {(() => {
                    const extraDetails = member.extra_details || member.extra_details_json || {}
                    if (extraDetails.hobbies || extraDetails.education || extraDetails.job) {
                      return (
                        <div className="mt-2 space-y-1">
                          {extraDetails.hobbies && (
                            <p className="text-xs text-gray-600">
                              <span className="font-medium">Hobbies:</span> {extraDetails.hobbies}
                            </p>
                          )}
                          {extraDetails.education && (
                            <p className="text-xs text-gray-600">
                              <span className="font-medium">Education:</span> {extraDetails.education}
                            </p>
                          )}
                          {extraDetails.job && (
                            <p className="text-xs text-gray-600">
                              <span className="font-medium">Job:</span> {extraDetails.job}
                            </p>
                          )}
                        </div>
                      )
                    }
                    return null
                  })()}
                </div>
              </div>
              {member.date_of_birth && (
                <p className="text-sm text-gray-500 mb-4">
                  DOB: {member.date_of_birth ? new Date(member.date_of_birth).toLocaleDateString() : 'N/A'}
                </p>
              )}
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(member)}
                  className="flex-1 bg-primary-100 text-primary-700 px-3 py-2 rounded hover:bg-primary-200 flex items-center justify-center space-x-1"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(member.id)}
                  className="flex-1 bg-red-100 text-red-700 px-3 py-2 rounded hover:bg-red-200 flex items-center justify-center space-x-1"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">
                {editingMember ? 'Edit Member' : 'Add Member'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender *
                  </label>
                  <select
                    required
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                
                {/* Relationship Fields */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Father (Optional)
                  </label>
                  <select
                    value={formData.father_id || ''}
                    onChange={(e) => setFormData({ ...formData, father_id: e.target.value || null })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">None</option>
                    {members
                      .filter(m => m.gender === 'Male' && m.id !== editingMember?.id)
                      .map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mother (Optional)
                  </label>
                  <select
                    value={formData.mother_id || ''}
                    onChange={(e) => setFormData({ ...formData, mother_id: e.target.value || null })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">None</option>
                    {members
                      .filter(m => m.gender === 'Female' && m.id !== editingMember?.id)
                      .map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Spouse (Optional)
                  </label>
                  <select
                    value={formData.spouse_id || ''}
                    onChange={(e) => setFormData({ ...formData, spouse_id: e.target.value || null })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">None</option>
                    {members
                      .filter(m => m.id !== editingMember?.id)
                      .map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Photo
                  </label>
                  {formData.photo_url && (
                    <div className="mb-2">
                      <img
                        src={formData.photo_url}
                        alt="Current photo"
                        className="w-20 h-20 rounded-full object-cover border-2 border-gray-300"
                      />
                      <p className="text-xs text-gray-500 mt-1">Current photo</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0]
                      if (file) {
                        // Preview the new image
                        const reader = new FileReader()
                        reader.onloadend = () => {
                          setFormData({ ...formData, photo: file, photo_url: reader.result })
                        }
                        reader.readAsDataURL(file)
                      } else {
                        setFormData({ ...formData, photo: null })
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Select a new photo to replace the current one</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hobbies
                  </label>
                  <input
                    type="text"
                    value={formData.hobbies}
                    onChange={(e) => setFormData({ ...formData, hobbies: e.target.value })}
                    placeholder="e.g., Reading, Sports, Music"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Education
                  </label>
                  <input
                    type="text"
                    value={formData.education}
                    onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                    placeholder="e.g., Bachelor's in Computer Science, MBA"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job/Profession
                  </label>
                  <input
                    type="text"
                    value={formData.job}
                    onChange={(e) => setFormData({ ...formData, job: e.target.value })}
                    placeholder="e.g., Software Engineer, Doctor, Teacher"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="flex space-x-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-primary-600 to-purple-600 text-white py-3 rounded-xl hover:shadow-lg transition-all duration-300 font-semibold transform hover:scale-105"
                  >
                    {editingMember ? 'Update' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingMember(null)
                      setFormData({ name: '', gender: 'Male', date_of_birth: '', photo: null, photo_url: null, father_id: null, mother_id: null, spouse_id: null, hobbies: '', education: '', job: '' })
                    }}
                    className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-all duration-200 font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default FamilyMembers

