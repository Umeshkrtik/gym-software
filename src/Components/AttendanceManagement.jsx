import { useState, useEffect } from 'react'

export default function AttendanceManagement() {
  const [members, setMembers] = useState([])
  const [attendance, setAttendance] = useState([])
  const [classes, setClasses] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [searchTerm, setSearchTerm] = useState('')
  const [showQuickCheckin, setShowQuickCheckin] = useState(false)
  const [checkinMemberId, setCheckinMemberId] = useState('')

  useEffect(() => {
    const savedMembers = JSON.parse(localStorage.getItem('gymMembers') || '[]')
    const savedAttendance = JSON.parse(localStorage.getItem('gymAttendance') || '[]')
    const savedClasses = JSON.parse(localStorage.getItem('gymClasses') || '[]')

    setMembers(savedMembers.filter(m => m.status === 'active'))
    setAttendance(savedAttendance)
    setClasses(savedClasses)
  }, [])

  const saveAttendanceToStorage = (updatedAttendance) => {
    localStorage.setItem('gymAttendance', JSON.stringify(updatedAttendance))
    setAttendance(updatedAttendance)
  }

  const quickCheckin = (memberId, type = 'gym') => {
    const member = members.find(m => m.id === memberId)
    if (!member) return

    const today = new Date().toISOString().split('T')[0]
    const existingCheckin = attendance.find(a => 
      a.memberId === memberId && 
      a.date === today && 
      a.type === type &&
      !a.checkoutTime
    )

    if (existingCheckin) {
      const updatedAttendance = attendance.map(a => 
        a.id === existingCheckin.id 
          ? { ...a, checkoutTime: new Date().toLocaleTimeString() }
          : a
      )
      saveAttendanceToStorage(updatedAttendance)
    } else {
      const newCheckin = {
        id: Date.now().toString(),
        memberId: memberId,
        memberName: member.name,
        date: today,
        checkinTime: new Date().toLocaleTimeString(),
        checkoutTime: null,
        type: type,
        timestamp: new Date().toISOString()
      }
      saveAttendanceToStorage([...attendance, newCheckin])
    }
  }

  const handleQuickCheckinSubmit = (e) => {
    e.preventDefault()
    if (checkinMemberId) {
      quickCheckin(checkinMemberId)
      setCheckinMemberId('')
      setShowQuickCheckin(false)
    }
  }

  const getTodayAttendance = () => {
    const today = new Date().toISOString().split('T')[0]
    return attendance.filter(a => a.date === today)
  }

  const getCheckedInMembers = () => {
    const today = new Date().toISOString().split('T')[0]
    return attendance.filter(a => 
      a.date === today && 
      !a.checkoutTime
    )
  }

  const getMemberCheckinStatus = (memberId) => {
    const today = new Date().toISOString().split('T')[0]
    return attendance.find(a => 
      a.memberId === memberId && 
      a.date === today && 
      !a.checkoutTime
    )
  }

  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.membershipId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const selectedDateAttendance = attendance.filter(a => a.date === selectedDate)

  return (
    <div className="attendance-management">
      {/* Back Button */}
      <button className="back-btn" onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'}>
         Back
      </button>

      <div className="section-header">
        <h2>Attendance Management</h2>
        <button 
          className="add-btn"
          onClick={() => setShowQuickCheckin(true)}
        >
          Quick Check-in
        </button>
      </div>

      <div className="attendance-summary">
        <div className="summary-card">
          <h3>Today's Attendance</h3>
          <div className="summary-number">{getTodayAttendance().length}</div>
        </div>
        <div className="summary-card">
          <h3>Currently Checked In</h3>
          <div className="summary-number">{getCheckedInMembers().length}</div>
        </div>
        <div className="summary-card">
          <h3>Total Members</h3>
          <div className="summary-number">{members.length}</div>
        </div>
        <div className="summary-card">
          <h3>Check-in Rate</h3>
          <div className="summary-number">
            {members.length > 0 ? Math.round((getTodayAttendance().length / members.length) * 100) : 0}%
          </div>
        </div>
      </div>

      {showQuickCheckin && (
        <div className="modal-overlay">
          <div className="modal">
            {/* Back button inside modal */}
            <button className="back-btn" onClick={() => setShowQuickCheckin(false)}>
              Back
            </button>
            <h3>Quick Check-in</h3>
            <form onSubmit={handleQuickCheckinSubmit}>
              <select
                value={checkinMemberId}
                onChange={(e) => setCheckinMemberId(e.target.value)}
                required
              >
                <option value="">Select Member</option>
                {members.map(member => {
                  const status = getMemberCheckinStatus(member.id)
                  return (
                    <option key={member.id} value={member.id}>
                      {member.name} - {member.membershipId} 
                      {status ? ' (Checked In)' : ' (Not Checked In)'}
                    </option>
                  )
                })}
              </select>

              <div className="form-actions">
                <button type="submit">
                  {checkinMemberId && getMemberCheckinStatus(checkinMemberId) ? 'Check Out' : 'Check In'}
                </button>
                <button type="button" onClick={() => setShowQuickCheckin(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="filters">
        <input
          type="text"
          placeholder="Search members..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
      </div>

      <div className="member-checkin-grid">
        <h3>Quick Member Check-in</h3>
        <div className="member-checkin-cards">
          {filteredMembers.slice(0, 8).map(member => {
            const checkinStatus = getMemberCheckinStatus(member.id)
            return (
              <div key={member.id} className="member-checkin-card">
                <div className="member-info">
                  <h4>{member.name}</h4>
                  <p>{member.membershipId}</p>
                  <p>{member.membershipType}</p>
                </div>
                {checkinStatus ? (
                  <div className="checked-in-status">
                    ✓ Checked in at {checkinStatus.checkinTime}
                    <button onClick={() => quickCheckin(member.id)}>
                      Check Out
                    </button>
                  </div>
                ) : (
                  <button onClick={() => quickCheckin(member.id)}>
                    Check In
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="attendance-table">
        <h3>Attendance for {selectedDate}</h3>
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Membership ID</th>
              <th>Check-in Time</th>
              <th>Check-out Time</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {selectedDateAttendance.map(record => (
              <tr key={record.id}>
                <td>{record.memberName}</td>
                <td>{members.find(m => m.id === record.memberId)?.membershipId}</td>
                <td>{record.checkinTime}</td>
                <td>{record.checkoutTime || 'Still checked in'}</td>
                <td>
                  <span className={`attendance-type ${record.type}`}>
                    {record.type}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${record.checkoutTime ? 'completed' : 'active'}`}>
                    {record.checkoutTime ? 'Completed' : 'Active'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
