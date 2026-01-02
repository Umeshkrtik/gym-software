
import { useState, useEffect } from 'react'

export default function StaffManagement() {
  const [staff, setStaff] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingStaff, setEditingStaff] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    role: 'trainer',
    specialization: '',
    hireDate: '',
    salary: '',
    status: 'active',
    address: '',
    emergencyContact: '',
    certifications: ''
  })

  useEffect(() => {
    const savedStaff = JSON.parse(localStorage.getItem('gymStaff') || '[]')
    setStaff(savedStaff)
  }, [])

  const saveToStorage = (updatedStaff) => {
    localStorage.setItem('gymStaff', JSON.stringify(updatedStaff))
    setStaff(updatedStaff)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (editingStaff) {
      const updatedStaff = staff.map(member => 
        member.id === editingStaff.id ? { ...formData, id: editingStaff.id } : member
      )
      saveToStorage(updatedStaff)
      setEditingStaff(null)
    } else {
      const newStaff = {
        ...formData,
        id: Date.now().toString(),
        salary: parseFloat(formData.salary)
      }
      saveToStorage([...staff, newStaff])
    }
    
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      email: '',
      phone: '',
      role: 'trainer',
      specialization: '',
      hireDate: '',
      salary: '',
      status: 'active',
      address: '',
      emergencyContact: '',
      certifications: ''
    })
    setShowAddForm(false)
  }

  const handleEdit = (member) => {
    setFormData(member)
    setEditingStaff(member)
    setShowAddForm(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this staff member?')) {
      const updatedStaff = staff.filter(member => member.id !== id)
      saveToStorage(updatedStaff)
    }
  }

  const filteredStaff = staff.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const roles = {
    trainer: { name: 'Trainer', color: '#4CAF50' },
    manager: { name: 'Manager', color: '#2196F3' },
    receptionist: { name: 'Receptionist', color: '#FF9800' },
    cleaner: { name: 'Cleaner', color: '#9C27B0' },
    maintenance: { name: 'Maintenance', color: '#795548' }
  }

  return (
    <div className="staff-management">
      <div className="section-header">
        <h2>Staff Management</h2>
        <button 
          className="add-btn"
          onClick={() => setShowAddForm(true)}
        >
          + Add Staff
        </button>
      </div>
        {/* Back Button */}
      <button className="back-btn" onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'}>
         Back
      </button>

      <div className="staff-summary">
        <div className="summary-card">
          <h3>Total Staff</h3>
          <div className="summary-number">{staff.length}</div>
        </div>
        <div className="summary-card">
          <h3>Active Staff</h3>
          <div className="summary-number">{staff.filter(s => s.status === 'active').length}</div>
        </div>
        <div className="summary-card">
          <h3>Trainers</h3>
          <div className="summary-number">{staff.filter(s => s.role === 'trainer').length}</div>
        </div>
        <div className="summary-card">
          <h3>Monthly Payroll</h3>
          <div className="summary-number">${staff.reduce((sum, s) => sum + (s.salary || 0), 0).toFixed(2)}</div>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search staff by name, email, or role..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}</h3>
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
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                >
                  <option value="trainer">Trainer</option>
                  <option value="manager">Manager</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="cleaner">Cleaner</option>
                  <option value="maintenance">Maintenance</option>
                </select>
                
                <input
                  type="text"
                  placeholder="Specialization"
                  value={formData.specialization}
                  onChange={(e) => setFormData({...formData, specialization: e.target.value})}
                />
                
                <input
                  type="date"
                  placeholder="Hire Date"
                  value={formData.hireDate}
                  onChange={(e) => setFormData({...formData, hireDate: e.target.value})}
                  required
                />
                
                <input
                  type="number"
                  step="0.01"
                  placeholder="Monthly Salary"
                  value={formData.salary}
                  onChange={(e) => setFormData({...formData, salary: e.target.value})}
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
                rows="2"
              ></textarea>
              
              <textarea
                placeholder="Certifications"
                value={formData.certifications}
                onChange={(e) => setFormData({...formData, certifications: e.target.value})}
                rows="2"
              ></textarea>
              
              <div className="form-actions">
                <button type="submit">{editingStaff ? 'Update' : 'Add'} Staff</button>
                <button type="button" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="staff-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Specialization</th>
              <th>Hire Date</th>
              <th>Salary</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStaff.map(member => (
              <tr key={member.id}>
                <td>{member.name}</td>
                <td>{member.email}</td>
                <td>{member.phone}</td>
                <td>
                  <span className={`role-badge ${member.role}`} style={{backgroundColor: roles[member.role]?.color}}>
                    {roles[member.role]?.name}
                  </span>
                </td>
                <td>{member.specialization}</td>
                <td>{member.hireDate}</td>
                <td>${member.salary}</td>
                <td>
                  <span className={`status-badge ${member.status}`}>
                    {member.status}
                  </span>
                </td>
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
