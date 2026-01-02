import { useState, useEffect } from 'react'

export default function SchedulingManagement() {
  const [classes, setClasses] = useState([])
  const [members, setMembers] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  const initialFormData = {
    id: '',
    name: '',
    instructor: '',
    date: '',
    startTime: '',
    endTime: '',
    capacity: '',
    price: '',
    description: '',
    status: 'scheduled'
  }

  const [formData, setFormData] = useState(initialFormData)

  useEffect(() => {
    const savedClasses = JSON.parse(localStorage.getItem('gymClasses') || '[]')
    const savedMembers = JSON.parse(localStorage.getItem('gymMembers') || '[]')
    setClasses(savedClasses)
    setMembers(savedMembers)
  }, [])

  const saveClassesToStorage = (updatedClasses) => {
    localStorage.setItem('gymClasses', JSON.stringify(updatedClasses))
    setClasses(updatedClasses)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (editingClass) {
      // Update existing class
      const updatedClasses = classes.map(cls =>
        cls.id === editingClass.id
          ? {
              ...formData,
              id: editingClass.id,
              capacity: parseInt(formData.capacity, 10),
              price: parseFloat(formData.price),
              enrolledMembers: editingClass.enrolledMembers || []
            }
          : cls
      )
      saveClassesToStorage(updatedClasses)
      setEditingClass(null)
    } else {
      // Add new class
      const newClass = {
        ...formData,
        id: Date.now().toString(),
        capacity: parseInt(formData.capacity, 10),
        price: parseFloat(formData.price),
        enrolledMembers: [],
        createdAt: new Date().toISOString()
      }
      saveClassesToStorage([...classes, newClass])
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData(initialFormData)
    setShowAddForm(false)
    setEditingClass(null)
  }

  const handleEdit = (cls) => {
    setFormData({
      id: cls.id,
      name: cls.name,
      instructor: cls.instructor,
      date: cls.date,
      startTime: cls.startTime,
      endTime: cls.endTime,
      capacity: cls.capacity.toString(),
      price: cls.price.toString(),
      description: cls.description,
      status: cls.status
    })
    setEditingClass(cls)
    setShowAddForm(true)
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this class?')) {
      const updatedClasses = classes.filter(cls => cls.id !== id)
      saveClassesToStorage(updatedClasses)
    }
  }

  const handleEnrollMember = (classId, memberId) => {
    const updatedClasses = classes.map(cls => {
      if (cls.id === classId) {
        if (
          !cls.enrolledMembers.includes(memberId) &&
          cls.enrolledMembers.length < cls.capacity
        ) {
          return { ...cls, enrolledMembers: [...cls.enrolledMembers, memberId] }
        }
      }
      return cls
    })
    saveClassesToStorage(updatedClasses)
  }

  const filteredClasses = classes.filter(cls => {
    const matchesSearch =
      cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.instructor.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDate = selectedDate ? cls.date === selectedDate : true
    return matchesSearch && matchesDate
  })

  const todaysClasses = classes.filter(
    cls => cls.date === new Date().toISOString().split('T')[0]
  )

  return (
    <div className="scheduling-management">
      <div className="section-header">
        <h2>Class Scheduling</h2>
        <button className="add-btn" onClick={() => setShowAddForm(true)}>
          + Schedule Class
        </button>
      </div>

      {/* Back Button */}
      <button
        className="back-btn"
        onClick={() =>
          window.history.length > 1
            ? window.history.back()
            : (window.location.href = '/')
        }
      >
        Back
      </button>

      <div className="schedule-summary">
        <div className="summary-card">
          <h3>Today's Classes</h3>
          <div className="summary-number">{todaysClasses.length}</div>
        </div>
        <div className="summary-card">
          <h3>Total Classes</h3>
          <div className="summary-number">{classes.length}</div>
        </div>
        <div className="summary-card">
          <h3>Active Classes</h3>
          <div className="summary-number">
            {classes.filter(c => c.status === 'scheduled').length}
          </div>
        </div>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search classes or instructors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
      </div>

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingClass ? 'Edit Class' : 'Schedule New Class'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="Class Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />

                <input
                  type="text"
                  placeholder="Instructor"
                  value={formData.instructor}
                  onChange={(e) =>
                    setFormData({ ...formData, instructor: e.target.value })
                  }
                  required
                />

                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  required
                />

                <input
                  type="time"
                  placeholder="Start Time"
                  value={formData.startTime}
                  onChange={(e) =>
                    setFormData({ ...formData, startTime: e.target.value })
                  }
                  required
                />

                <input
                  type="time"
                  placeholder="End Time"
                  value={formData.endTime}
                  onChange={(e) =>
                    setFormData({ ...formData, endTime: e.target.value })
                  }
                  required
                />

                <input
                  type="number"
                  placeholder="Capacity"
                  value={formData.capacity}
                  onChange={(e) =>
                    setFormData({ ...formData, capacity: e.target.value })
                  }
                  required
                />

                <input
                  type="number"
                  step="0.01"
                  placeholder="Price"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  required
                />

                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <textarea
                placeholder="Class Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows="3"
              ></textarea>

              <div className="form-actions">
                <button type="submit">
                  {editingClass ? 'Update Class' : 'Schedule Class'}
                </button>
                <button type="button" onClick={resetForm}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="classes-table">
        <h3>Scheduled Classes</h3>
        <table>
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Instructor</th>
              <th>Date</th>
              <th>Time</th>
              <th>Capacity</th>
              <th>Enrolled</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredClasses.map((cls) => (
              <tr key={cls.id}>
                <td>{cls.name}</td>
                <td>{cls.instructor}</td>
                <td>{new Date(cls.date).toLocaleDateString()}</td>
                <td>
                  {cls.startTime} - {cls.endTime}
                </td>
                <td>{cls.capacity}</td>
                <td>{cls.enrolledMembers?.length || 0}</td>
                <td>₹{cls.price}</td>
                <td>
                  <span className={`status-badge ${cls.status}`}>
                    {cls.status}
                  </span>
                </td>
                <td>
                  <button onClick={() => handleEdit(cls)}>Edit</button>
                  <button onClick={() => handleDelete(cls.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
