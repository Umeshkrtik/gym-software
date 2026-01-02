

import { useState, useEffect } from 'react'

export default function TrainerTools() {
  const [trainers, setTrainers] = useState([])
  const [classes, setClasses] = useState([])
  const [trainerSchedules, setTrainerSchedules] = useState([])
  const [selectedTrainer, setSelectedTrainer] = useState('')
  const [selectedWeek, setSelectedWeek] = useState(getWeekStart(new Date()))
  const [showScheduleForm, setShowScheduleForm] = useState(false)

  const [scheduleData, setScheduleData] = useState({
    trainerId: '',
    date: '',
    startTime: '',
    endTime: '',
    type: 'class', // 'class', 'personal', 'break'
    classId: '',
    notes: ''
  })

  useEffect(() => {
    const savedStaff = JSON.parse(localStorage.getItem('gymStaff') || '[]')
    const savedClasses = JSON.parse(localStorage.getItem('gymClasses') || '[]')
    const savedSchedules = JSON.parse(localStorage.getItem('trainerSchedules') || '[]')
    
    setTrainers(savedStaff.filter(s => s.role === 'trainer'))
    setClasses(savedClasses)
    setTrainerSchedules(savedSchedules)
  }, [])

  function getWeekStart(date) {
    const d = new Date(date)
    const day = d.getDay()
    const diff = d.getDate() - day
    return new Date(d.setDate(diff)).toISOString().split('T')[0]
  }

  const saveSchedulesToStorage = (updatedSchedules) => {
    localStorage.setItem('trainerSchedules', JSON.stringify(updatedSchedules))
    setTrainerSchedules(updatedSchedules)
  }

  const handleScheduleSubmit = (e) => {
    e.preventDefault()
    
    const trainer = trainers.find(t => t.id === scheduleData.trainerId)
    if (!trainer) {
      alert('Please select a trainer')
      return
    }

    // Validate time range
    if (scheduleData.startTime >= scheduleData.endTime) {
      alert('End time must be after start time')
      return
    }

    // Check for conflicts
    const conflicts = trainerSchedules.filter(s => 
      s.trainerId === scheduleData.trainerId &&
      s.date === scheduleData.date &&
      s.id !== scheduleData.id &&
      ((scheduleData.startTime >= s.startTime && scheduleData.startTime < s.endTime) ||
       (scheduleData.endTime > s.startTime && scheduleData.endTime <= s.endTime) ||
       (scheduleData.startTime <= s.startTime && scheduleData.endTime >= s.endTime))
    )

    if (conflicts.length > 0) {
      alert('This trainer already has a schedule during this time period')
      return
    }

    const newSchedule = {
      id: Date.now().toString(),
      ...scheduleData,
      trainerName: trainer.name,
      className: scheduleData.classId ? classes.find(c => c.id === scheduleData.classId)?.name || 'Unknown Class' : '',
      timestamp: new Date().toISOString()
    }

    saveSchedulesToStorage([...trainerSchedules, newSchedule])
    setShowScheduleForm(false)
    resetScheduleForm()
  }

  const resetScheduleForm = () => {
    setScheduleData({
      trainerId: '',
      date: '',
      startTime: '',
      endTime: '',
      type: 'class',
      classId: '',
      notes: ''
    })
  }

  const deleteSchedule = (id) => {
    if (window.confirm('Are you sure you want to delete this schedule entry?')) {
      const updatedSchedules = trainerSchedules.filter(s => s.id !== id)
      saveSchedulesToStorage(updatedSchedules)
    }
  }

  const getTrainerSchedule = (trainerId, week) => {
    const weekEnd = new Date(week)
    weekEnd.setDate(weekEnd.getDate() + 7)
    
    return trainerSchedules.filter(s => {
      const scheduleDate = new Date(s.date)
      return s.trainerId === trainerId && 
             scheduleDate >= new Date(week) && 
             scheduleDate < weekEnd
    })
  }

  const getWeekDays = (weekStart) => {
    const days = []
    const start = new Date(weekStart)
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      days.push(day)
    }
    
    return days
  }

  const getTrainerStats = (trainerId) => {
    const trainerSchedule = trainerSchedules.filter(s => s.trainerId === trainerId)
    const thisWeek = getTrainerSchedule(trainerId, selectedWeek)
    
    return {
      totalClasses: trainerSchedule.filter(s => s.type === 'class').length,
      weeklyClasses: thisWeek.filter(s => s.type === 'class').length,
      weeklyHours: thisWeek.reduce((sum, s) => {
        const start = new Date(`2000-01-01T${s.startTime}`)
        const end = new Date(`2000-01-01T${s.endTime}`)
        return sum + (end - start) / (1000 * 60 * 60)
      }, 0)
    }
  }

  return (
    <div className="trainer-tools">
      <div className="section-header">
        <h2>Trainer Tools</h2>
        <button 
          className="add-btn"
          onClick={() => setShowScheduleForm(true)}
        >
          + Add Schedule
        </button>
      </div>
        {/* Back Button */}
      <button className="back-btn" onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'}>
         Back
      </button>

      <div className="trainer-summary">
        <div className="summary-card">
          <h3>Total Trainers</h3>
          <div className="summary-number">{trainers.length}</div>
        </div>
        <div className="summary-card">
          <h3>Active Trainers</h3>
          <div className="summary-number">{trainers.filter(t => t.status === 'active').length}</div>
        </div>
        <div className="summary-card">
          <h3>Weekly Schedules</h3>
          <div className="summary-number">{trainerSchedules.filter(s => {
            const scheduleDate = new Date(s.date)
            const weekStart = new Date(selectedWeek)
            const weekEnd = new Date(weekStart)
            weekEnd.setDate(weekEnd.getDate() + 7)
            return scheduleDate >= weekStart && scheduleDate < weekEnd
          }).length}</div>
        </div>
      </div>

      <div className="filters">
        <select
          value={selectedTrainer}
          onChange={(e) => setSelectedTrainer(e.target.value)}
        >
          <option value="">All Trainers</option>
          {trainers.map(trainer => (
            <option key={trainer.id} value={trainer.id}>{trainer.name}</option>
          ))}
        </select>
        
        <input
          type="week"
          value={selectedWeek}
          onChange={(e) => setSelectedWeek(e.target.value)}
        />
      </div>

      {showScheduleForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Add Schedule Entry</h3>
            <form onSubmit={handleScheduleSubmit}>
              <div className="form-grid">
                <select
                  value={scheduleData.trainerId}
                  onChange={(e) => setScheduleData({...scheduleData, trainerId: e.target.value})}
                  required
                >
                  <option value="">Select Trainer</option>
                  {trainers.map(trainer => (
                    <option key={trainer.id} value={trainer.id}>{trainer.name}</option>
                  ))}
                </select>
                
                <input
                  type="date"
                  value={scheduleData.date}
                  onChange={(e) => setScheduleData({...scheduleData, date: e.target.value})}
                  required
                />
                
                <input
                  type="time"
                  value={scheduleData.startTime}
                  onChange={(e) => setScheduleData({...scheduleData, startTime: e.target.value})}
                  required
                />
                
                <input
                  type="time"
                  value={scheduleData.endTime}
                  onChange={(e) => setScheduleData({...scheduleData, endTime: e.target.value})}
                  required
                />
                
                <select
                  value={scheduleData.type}
                  onChange={(e) => setScheduleData({...scheduleData, type: e.target.value, classId: ''})}
                >
                  <option value="class">Class</option>
                  <option value="personal">Personal Training</option>
                  <option value="break">Break</option>
                </select>
                
                {scheduleData.type === 'class' && (
                  <select
                    value={scheduleData.classId}
                    onChange={(e) => setScheduleData({...scheduleData, classId: e.target.value})}
                  >
                    <option value="">Select Class</option>
                    {classes.filter(c => c.date === scheduleData.date).map(cls => (
                      <option key={cls.id} value={cls.id}>{cls.name}</option>
                    ))}
                  </select>
                )}
              </div>
              
              <textarea
                placeholder="Notes"
                value={scheduleData.notes}
                onChange={(e) => setScheduleData({...scheduleData, notes: e.target.value})}
                rows="3"
              ></textarea>
              
              <div className="form-actions">
                <button type="submit">Add Schedule</button>
                <button type="button" onClick={() => setShowScheduleForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="trainers-grid">
        {trainers.filter(t => !selectedTrainer || t.id === selectedTrainer).map(trainer => {
          const stats = getTrainerStats(trainer.id)
          const weekSchedule = getTrainerSchedule(trainer.id, selectedWeek)
          
          return (
            <div key={trainer.id} className="trainer-card">
              <div className="trainer-header">
                <h3>{trainer.name}</h3>
                <span className="trainer-specialization">{trainer.specialization}</span>
              </div>
              
              <div className="trainer-stats">
                <div className="stat">
                  <span className="stat-label">Weekly Classes:</span>
                  <span className="stat-value">{stats.weeklyClasses}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Weekly Hours:</span>
                  <span className="stat-value">{stats.weeklyHours.toFixed(1)}h</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Total Classes:</span>
                  <span className="stat-value">{stats.totalClasses}</span>
                </div>
              </div>
              
              <div className="weekly-schedule">
                <h4>Weekly Schedule</h4>
                {getWeekDays(selectedWeek).map(day => {
                  const daySchedules = weekSchedule.filter(s => s.date === day.toISOString().split('T')[0])
                  
                  return (
                    <div key={day.toISOString()} className="day-schedule">
                      <div className="day-header">
                        <strong>{day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</strong>
                      </div>
                      {daySchedules.length > 0 ? (
                        daySchedules.map(schedule => (
                          <div key={schedule.id} className={`schedule-entry ${schedule.type}`}>
                            <div className="schedule-time">
                              {schedule.startTime} - {schedule.endTime}
                            </div>
                            <div className="schedule-details">
                              {schedule.type === 'class' ? schedule.className : schedule.type}
                            </div>
                            <button 
                              className="delete-schedule"
                              onClick={() => deleteSchedule(schedule.id)}
                            >
                              ×
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="no-schedule">No schedule</div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
