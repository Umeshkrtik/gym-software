
import { useState, useEffect } from 'react'

export default function WorkoutManagement() {
  const [workouts, setWorkouts] = useState([])
  const [exercises, setExercises] = useState([])
  const [members, setMembers] = useState([])
  const [workoutPlans, setWorkoutPlans] = useState([])
  const [activeTab, setActiveTab] = useState('exercises')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const [exerciseFormData, setExerciseFormData] = useState({
    id: '',
    name: '',
    category: 'strength',
    muscleGroup: '',
    equipment: '',
    description: '',
    instructions: '',
    difficulty: 'beginner'
  })

  const [workoutPlanFormData, setWorkoutPlanFormData] = useState({
    id: '',
    name: '',
    description: '',
    duration: '',
    difficulty: 'beginner',
    category: 'strength',
    exercises: [],
    createdBy: ''
  })

  const [workoutSessionData, setWorkoutSessionData] = useState({
    id: '',
    memberId: '',
    workoutPlanId: '',
    date: new Date().toISOString().split('T')[0],
    exercises: [],
    duration: '',
    notes: '',
    status: 'planned'
  })

  useEffect(() => {
    const savedExercises = JSON.parse(localStorage.getItem('gymExercises') || '[]')
    const savedWorkoutPlans = JSON.parse(localStorage.getItem('gymWorkoutPlans') || '[]')
    const savedWorkouts = JSON.parse(localStorage.getItem('gymWorkoutSessions') || '[]')
    const savedMembers = JSON.parse(localStorage.getItem('gymMembers') || '[]')

    if (savedExercises.length === 0) {
      const defaultExercises = [
        { id: '1', name: 'Push-ups', category: 'strength', muscleGroup: 'chest', equipment: 'bodyweight', description: 'Classic upper body exercise', difficulty: 'beginner' },
        { id: '2', name: 'Squats', category: 'strength', muscleGroup: 'legs', equipment: 'bodyweight', description: 'Lower body strength exercise', difficulty: 'beginner' },
        { id: '3', name: 'Deadlifts', category: 'strength', muscleGroup: 'back', equipment: 'barbell', description: 'Compound strength exercise', difficulty: 'intermediate' },
        { id: '4', name: 'Running', category: 'cardio', muscleGroup: 'full body', equipment: 'treadmill', description: 'Cardiovascular exercise', difficulty: 'beginner' },
        { id: '5', name: 'Bench Press', category: 'strength', muscleGroup: 'chest', equipment: 'barbell', description: 'Upper body strength exercise', difficulty: 'intermediate' }
      ]
      localStorage.setItem('gymExercises', JSON.stringify(defaultExercises))
      setExercises(defaultExercises)
    } else {
      setExercises(savedExercises)
    }

    setWorkoutPlans(savedWorkoutPlans)
    setWorkouts(savedWorkouts)
    setMembers(savedMembers.filter(m => m.status === 'active'))
  }, [])

  const saveExercisesToStorage = (updatedExercises) => {
    localStorage.setItem('gymExercises', JSON.stringify(updatedExercises))
    setExercises(updatedExercises)
  }

  const saveWorkoutPlansToStorage = (updatedPlans) => {
    localStorage.setItem('gymWorkoutPlans', JSON.stringify(updatedPlans))
    setWorkoutPlans(updatedPlans)
  }

  const saveWorkoutSessionsToStorage = (updatedSessions) => {
    localStorage.setItem('gymWorkoutSessions', JSON.stringify(updatedSessions))
    setWorkouts(updatedSessions)
  }

  const handleExerciseSubmit = (e) => {
    e.preventDefault()
    
    if (editingItem) {
      const updatedExercises = exercises.map(ex => 
        ex.id === editingItem.id ? { ...exerciseFormData, id: editingItem.id } : ex
      )
      saveExercisesToStorage(updatedExercises)
    } else {
      const newExercise = {
        ...exerciseFormData,
        id: Date.now().toString()
      }
      saveExercisesToStorage([...exercises, newExercise])
    }
    
    resetExerciseForm()
  }

  const handleWorkoutPlanSubmit = (e) => {
    e.preventDefault()
    
    if (editingItem) {
      const updatedPlans = workoutPlans.map(plan => 
        plan.id === editingItem.id ? { ...workoutPlanFormData, id: editingItem.id } : plan
      )
      saveWorkoutPlansToStorage(updatedPlans)
    } else {
      const newPlan = {
        ...workoutPlanFormData,
        id: Date.now().toString(),
        createdDate: new Date().toISOString().split('T')[0]
      }
      saveWorkoutPlansToStorage([...workoutPlans, newPlan])
    }
    
    resetWorkoutPlanForm()
  }

  const resetExerciseForm = () => {
    setExerciseFormData({
      id: '', name: '', category: 'strength', muscleGroup: '',
      equipment: '', description: '', instructions: '', difficulty: 'beginner'
    })
    setShowAddForm(false)
    setEditingItem(null)
  }

  const resetWorkoutPlanForm = () => {
    setWorkoutPlanFormData({
      id: '', name: '', description: '', duration: '',
      difficulty: 'beginner', category: 'strength', exercises: [], createdBy: ''
    })
    setShowAddForm(false)
    setEditingItem(null)
  }

  const addExerciseToWorkoutPlan = (exerciseId) => {
    const exercise = exercises.find(ex => ex.id === exerciseId)
    if (exercise && !workoutPlanFormData.exercises.find(ex => ex.exerciseId === exerciseId)) {
      setWorkoutPlanFormData({
        ...workoutPlanFormData,
        exercises: [...workoutPlanFormData.exercises, {
          exerciseId,
          name: exercise.name,
          sets: 3,
          reps: 10,
          weight: 0,
          restTime: 60
        }]
      })
    }
  }

  const removeExerciseFromPlan = (exerciseId) => {
    setWorkoutPlanFormData({
      ...workoutPlanFormData,
      exercises: workoutPlanFormData.exercises.filter(ex => ex.exerciseId !== exerciseId)
    })
  }

  const updateExerciseInPlan = (exerciseId, field, value) => {
    setWorkoutPlanFormData({
      ...workoutPlanFormData,
      exercises: workoutPlanFormData.exercises.map(ex =>
        ex.exerciseId === exerciseId ? { ...ex, [field]: value } : ex
      )
    })
  }

  const assignWorkoutToMember = (memberId, workoutPlanId) => {
    const newSession = {
      id: Date.now().toString(),
      memberId,
      workoutPlanId,
      date: new Date().toISOString().split('T')[0],
      exercises: workoutPlans.find(p => p.id === workoutPlanId)?.exercises || [],
      duration: '',
      notes: '',
      status: 'planned'
    }
    saveWorkoutSessionsToStorage([...workouts, newSession])
  }

  const deleteItem = (id, type) => {
    if (window.confirm(`Are you sure you want to delete this ${type}?`)) {
      if (type === 'exercise') {
        saveExercisesToStorage(exercises.filter(ex => ex.id !== id))
      } else if (type === 'workout plan') {
        saveWorkoutPlansToStorage(workoutPlans.filter(plan => plan.id !== id))
      }
    }
  }

  const editItem = (item, type) => {
    setEditingItem(item)
    if (type === 'exercise') {
      setExerciseFormData(item)
      setActiveTab('exercises')
    } else if (type === 'workout plan') {
      setWorkoutPlanFormData(item)
      setActiveTab('plans')
    }
    setShowAddForm(true)
  }

  const filteredExercises = exercises.filter(ex =>
    ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ex.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ex.muscleGroup.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredWorkoutPlans = workoutPlans.filter(plan =>
    plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    plan.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="workout-management">
      <div className="section-header">
        <h2>Workout Training Management</h2>
        <button 
          className="add-btn"
          onClick={() => setShowAddForm(true)}
        >
          + Add {activeTab === 'exercises' ? 'Exercise' : activeTab === 'plans' ? 'Workout Plan' : 'Session'}
        </button>
      </div>
        {/* Back Button */}
      <button className="back-btn" onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'}>
         Back
      </button>

      <div className="workout-summary">
        <div className="summary-card">
          <h3>Total Exercises</h3>
          <div className="summary-number">{exercises.length}</div>
        </div>
        <div className="summary-card">
          <h3>Workout Plans</h3>
          <div className="summary-number">{workoutPlans.length}</div>
        </div>
        <div className="summary-card">
          <h3>Active Sessions</h3>
          <div className="summary-number">{workouts.filter(w => w.status === 'in-progress').length}</div>
        </div>
        <div className="summary-card">
          <h3>Completed Today</h3>
          <div className="summary-number">{workouts.filter(w => 
            w.status === 'completed' && 
            w.date === new Date().toISOString().split('T')[0]
          ).length}</div>
        </div>
      </div>

      <div className="workout-tabs">
        <button 
          className={activeTab === 'exercises' ? 'active' : ''}
          onClick={() => setActiveTab('exercises')}
        >
          Exercise Library
        </button>
        <button 
          className={activeTab === 'plans' ? 'active' : ''}
          onClick={() => setActiveTab('plans')}
        >
          Workout Plans
        </button>
        <button 
          className={activeTab === 'sessions' ? 'active' : ''}
          onClick={() => setActiveTab('sessions')}
        >
          Member Sessions
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder={`Search ${activeTab}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Exercise Library Tab */}
      {activeTab === 'exercises' && (
        <div className="exercises-grid">
          {filteredExercises.map(exercise => (
            <div key={exercise.id} className="exercise-card">
              <div className="exercise-header">
                <h3>{exercise.name}</h3>
                <div className="exercise-actions">
                  <button onClick={() => editItem(exercise, 'exercise')}>Edit</button>
                  <button onClick={() => deleteItem(exercise.id, 'exercise')}>Delete</button>
                </div>
              </div>
              <div className="exercise-details">
                <span className={`badge ${exercise.category}`}>{exercise.category}</span>
                <span className={`badge ${exercise.difficulty}`}>{exercise.difficulty}</span>
              </div>
              <p><strong>Muscle Group:</strong> {exercise.muscleGroup}</p>
              <p><strong>Equipment:</strong> {exercise.equipment}</p>
              <p>{exercise.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Workout Plans Tab */}
      {activeTab === 'plans' && (
        <div className="plans-grid">
          {filteredWorkoutPlans.map(plan => (
            <div key={plan.id} className="plan-card">
              <div className="plan-header">
                <h3>{plan.name}</h3>
                <div className="plan-actions">
                  <button onClick={() => editItem(plan, 'workout plan')}>Edit</button>
                  <button onClick={() => deleteItem(plan.id, 'workout plan')}>Delete</button>
                </div>
              </div>
              <div className="plan-details">
                <span className={`badge ${plan.category}`}>{plan.category}</span>
                <span className={`badge ${plan.difficulty}`}>{plan.difficulty}</span>
                <span className="duration">{plan.duration} min</span>
              </div>
              <p>{plan.description}</p>
              <div className="plan-exercises">
                <h4>Exercises ({plan.exercises.length})</h4>
                {plan.exercises.slice(0, 3).map(ex => (
                  <div key={ex.exerciseId} className="mini-exercise">
                    {ex.name} - {ex.sets}x{ex.reps}
                  </div>
                ))}
                {plan.exercises.length > 3 && <span>...and {plan.exercises.length - 3} more</span>}
              </div>
              <div className="assign-workout">
                <select onChange={(e) => e.target.value && assignWorkoutToMember(e.target.value, plan.id)}>
                  <option value="">Assign to Member</option>
                  {members.map(member => (
                    <option key={member.id} value={member.id}>{member.name}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Member Sessions Tab */}
      {activeTab === 'sessions' && (
        <div className="sessions-list">
          {workouts.map(session => {
            const member = members.find(m => m.id === session.memberId)
            const plan = workoutPlans.find(p => p.id === session.workoutPlanId)
            
            return (
              <div key={session.id} className="session-card">
                <div className="session-header">
                  <h3>{member?.name || 'Unknown Member'}</h3>
                  <span className={`status ${session.status}`}>{session.status}</span>
                </div>
                <div className="session-details">
                  <p><strong>Workout:</strong> {plan?.name || 'Unknown Plan'}</p>
                  <p><strong>Date:</strong> {session.date}</p>
                  {session.duration && <p><strong>Duration:</strong> {session.duration} min</p>}
                </div>
                {session.notes && (
                  <div className="session-notes">
                    <strong>Notes:</strong> {session.notes}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Add/Edit Exercise Form */}
      {showAddForm && activeTab === 'exercises' && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingItem ? 'Edit Exercise' : 'Add New Exercise'}</h3>
            <form onSubmit={handleExerciseSubmit}>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="Exercise Name"
                  value={exerciseFormData.name}
                  onChange={(e) => setExerciseFormData({...exerciseFormData, name: e.target.value})}
                  required
                />
                
                <select
                  value={exerciseFormData.category}
                  onChange={(e) => setExerciseFormData({...exerciseFormData, category: e.target.value})}
                >
                  <option value="strength">Strength</option>
                  <option value="cardio">Cardio</option>
                  <option value="flexibility">Flexibility</option>
                  <option value="sports">Sports</option>
                </select>
                
                <input
                  type="text"
                  placeholder="Muscle Group"
                  value={exerciseFormData.muscleGroup}
                  onChange={(e) => setExerciseFormData({...exerciseFormData, muscleGroup: e.target.value})}
                  required
                />
                
                <input
                  type="text"
                  placeholder="Equipment"
                  value={exerciseFormData.equipment}
                  onChange={(e) => setExerciseFormData({...exerciseFormData, equipment: e.target.value})}
                  required
                />
                
                <select
                  value={exerciseFormData.difficulty}
                  onChange={(e) => setExerciseFormData({...exerciseFormData, difficulty: e.target.value})}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              
              <textarea
                placeholder="Description"
                value={exerciseFormData.description}
                onChange={(e) => setExerciseFormData({...exerciseFormData, description: e.target.value})}
                rows="3"
              />
              
              <textarea
                placeholder="Instructions"
                value={exerciseFormData.instructions}
                onChange={(e) => setExerciseFormData({...exerciseFormData, instructions: e.target.value})}
                rows="4"
              />
              
              <div className="form-actions">
                <button type="submit">{editingItem ? 'Update' : 'Add'} Exercise</button>
                <button type="button" onClick={resetExerciseForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Workout Plan Form */}
      {showAddForm && activeTab === 'plans' && (
        <div className="modal-overlay">
          <div className="modal large-modal">
            <h3>{editingItem ? 'Edit Workout Plan' : 'Create New Workout Plan'}</h3>
            <form onSubmit={handleWorkoutPlanSubmit}>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="Plan Name"
                  value={workoutPlanFormData.name}
                  onChange={(e) => setWorkoutPlanFormData({...workoutPlanFormData, name: e.target.value})}
                  required
                />
                
                <input
                  type="number"
                  placeholder="Duration (minutes)"
                  value={workoutPlanFormData.duration}
                  onChange={(e) => setWorkoutPlanFormData({...workoutPlanFormData, duration: e.target.value})}
                  required
                />
                
                <select
                  value={workoutPlanFormData.category}
                  onChange={(e) => setWorkoutPlanFormData({...workoutPlanFormData, category: e.target.value})}
                >
                  <option value="strength">Strength</option>
                  <option value="cardio">Cardio</option>
                  <option value="flexibility">Flexibility</option>
                  <option value="mixed">Mixed</option>
                </select>
                
                <select
                  value={workoutPlanFormData.difficulty}
                  onChange={(e) => setWorkoutPlanFormData({...workoutPlanFormData, difficulty: e.target.value})}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              
              <textarea
                placeholder="Plan Description"
                value={workoutPlanFormData.description}
                onChange={(e) => setWorkoutPlanFormData({...workoutPlanFormData, description: e.target.value})}
                rows="3"
              />
              
              <div className="exercise-selector">
                <h4>Add Exercises to Plan</h4>
                <select onChange={(e) => e.target.value && addExerciseToWorkoutPlan(e.target.value)}>
                  <option value="">Select Exercise</option>
                  {exercises.map(exercise => (
                    <option key={exercise.id} value={exercise.id}>{exercise.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="plan-exercises-list">
                <h4>Exercises in Plan ({workoutPlanFormData.exercises.length})</h4>
                {workoutPlanFormData.exercises.map(exercise => (
                  <div key={exercise.exerciseId} className="plan-exercise-item">
                    <span className="exercise-name">{exercise.name}</span>
                    <div className="exercise-params">
                      <input
                        type="number"
                        placeholder="Sets"
                        value={exercise.sets}
                        onChange={(e) => updateExerciseInPlan(exercise.exerciseId, 'sets', e.target.value)}
                        min="1"
                      />
                      <input
                        type="number"
                        placeholder="Reps"
                        value={exercise.reps}
                        onChange={(e) => updateExerciseInPlan(exercise.exerciseId, 'reps', e.target.value)}
                        min="1"
                      />
                      <input
                        type="number"
                        placeholder="Weight (kg)"
                        value={exercise.weight}
                        onChange={(e) => updateExerciseInPlan(exercise.exerciseId, 'weight', e.target.value)}
                        min="0"
                      />
                      <input
                        type="number"
                        placeholder="Rest (sec)"
                        value={exercise.restTime}
                        onChange={(e) => updateExerciseInPlan(exercise.exerciseId, 'restTime', e.target.value)}
                        min="0"
                      />
                    </div>
                    <button 
                      type="button" 
                      onClick={() => removeExerciseFromPlan(exercise.exerciseId)}
                      className="remove-exercise"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              
              <div className="form-actions">
                <button type="submit">{editingItem ? 'Update' : 'Create'} Plan</button>
                <button type="button" onClick={resetWorkoutPlanForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
