
import { useState, useEffect } from 'react'

export default function MembershipManagement() {
  const [members, setMembers] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingMember, setEditingMember] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    membershipType: 'basic',
    membershipStart: '',
    membershipExpiry: '',
    status: 'active',
    emergencyContact: '',
    address: ''
  })

  useEffect(() => {
    const savedMembers = JSON.parse(localStorage.getItem('gymMembers') || '[]')
    setMembers(savedMembers)
  }, [])

  const saveToStorage = (updatedMembers) => {
    localStorage.setItem('gymMembers', JSON.stringify(updatedMembers))
    setMembers(updatedMembers)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (editingMember) {
      // Update existing member
      const updatedMembers = members.map(member => 
        member.id === editingMember.id ? { ...formData, id: editingMember.id } : member
      )
      saveToStorage(updatedMembers)
      setEditingMember(null)
    } else {
      // Add new member
      const newMember = {
        ...formData,
        id: Date.now().toString(),
        joinDate: new Date().toISOString().split('T')[0]
      }
      saveToStorage([...members, newMember])
    }
    
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      email: '',
      phone: '',
      membershipType: 'basic',
      membershipStart: '',
      membershipExpiry: '',
      status: 'active',
      emergencyContact: '',
      address: ''
    })
    setShowAddForm(false)
  }

  const handleEdit = (member) => {
    setFormData(member)
    setEditingMember(member)
    setShowAddForm(true)
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this member?')) {
      const updatedMembers = members.filter(member => member.id !== id)
      saveToStorage(updatedMembers)
    }
  }

  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const membershipTypes = {
    basic: { name: 'Basic', price: 29.99 },
    premium: { name: 'Premium', price: 49.99 },
    vip: { name: 'VIP', price: 79.99 }
  }

  return (
    <div className="membership-management">
      <div className="section-header">
        <h2>Membership Management</h2>
        <button 
          className="add-btn"
          onClick={() => setShowAddForm(true)}
        >
          + Add Member
        </button>
      </div>
        {/* Back Button */}
      <button className="back-btn" onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'}>
         Back
      </button>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search members by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingMember ? 'Edit Member' : 'Add New Member'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
                
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
                
                <input
                  type="tel"
                  placeholder="Phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  required
                />
                
                <select
                  value={formData.membershipType}
                  onChange={(e) => setFormData({...formData, membershipType: e.target.value})}
                >
                  <option value="basic">Basic - $29.99/month</option>
                  <option value="premium">Premium - $49.99/month</option>
                  <option value="vip">VIP - $79.99/month</option>
                </select>
                
                <input
                  type="date"
                  placeholder="Membership Start"
                  value={formData.membershipStart}
                  onChange={(e) => setFormData({...formData, membershipStart: e.target.value})}
                  required
                />
                
                <input
                  type="date"
                  placeholder="Membership Expiry"
                  value={formData.membershipExpiry}
                  onChange={(e) => setFormData({...formData, membershipExpiry: e.target.value})}
                  required
                />
                
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
                
                <input
                  type="text"
                  placeholder="Emergency Contact"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                />
              </div>
              
              <textarea
                placeholder="Address"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
              ></textarea>
              
              <div className="form-actions">
                <button type="submit">{editingMember ? 'Update' : 'Add'} Member</button>
                <button type="button" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="members-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Membership</th>
              <th>Status</th>
              <th>Expiry Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map(member => (
              <tr key={member.id}>
                <td>{member.name}</td>
                <td>{member.email}</td>
                <td>{member.phone}</td>
                <td>
                  <span className={`membership-badge ${member.membershipType}`}>
                    {membershipTypes[member.membershipType].name}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${member.status}`}>
                    {member.status}
                  </span>
                </td>
                <td>{member.membershipExpiry}</td>
                <td>
                  <button onClick={() => handleEdit(member)}>Edit</button>
                  <button onClick={() => handleDelete(member.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
