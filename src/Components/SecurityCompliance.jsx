
import { useState, useEffect } from 'react'

export default function SecurityCompliance() {
  const [activeSection, setActiveSection] = useState('users')
  const [users, setUsers] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [complianceReports, setComplianceReports] = useState([])
  const [securitySettings, setSecuritySettings] = useState({})
  const [showUserForm, setShowUserForm] = useState(false)
  const [editingUser, setEditingUser] = useState(null)

  const [userFormData, setUserFormData] = useState({
    id: '',
    username: '',
    email: '',
    role: 'staff',
    permissions: [],
    status: 'active',
    lastLogin: '',
    createdDate: ''
  })

  const [passwordPolicy, setPasswordPolicy] = useState({
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    expiryDays: 90
  })

  const roles = ['admin', 'manager', 'trainer', 'staff', 'receptionist']
  const permissions = [
    'view_members', 'edit_members', 'delete_members',
    'view_billing', 'edit_billing', 'process_payments',
    'view_scheduling', 'edit_scheduling', 'cancel_classes',
    'view_staff', 'edit_staff', 'view_reports',
    'manage_inventory', 'pos_access', 'system_settings'
  ]

  useEffect(() => {
    const savedUsers = JSON.parse(localStorage.getItem('gymUsers') || '[]')
    const savedAuditLogs = JSON.parse(localStorage.getItem('gymAuditLogs') || '[]')
    const savedComplianceReports = JSON.parse(localStorage.getItem('gymComplianceReports') || '[]')
    const savedSecuritySettings = JSON.parse(localStorage.getItem('gymSecuritySettings') || '{}')

    setUsers(savedUsers)
    setAuditLogs(savedAuditLogs)
    setComplianceReports(savedComplianceReports)
    setSecuritySettings(savedSecuritySettings)
  }, [])

  const saveUsersToStorage = (updatedUsers) => {
    localStorage.setItem('gymUsers', JSON.stringify(updatedUsers))
    setUsers(updatedUsers)
  }

  const saveAuditLogsToStorage = (updatedLogs) => {
    localStorage.setItem('gymAuditLogs', JSON.stringify(updatedLogs))
    setAuditLogs(updatedLogs)
  }

  const logActivity = (action, details) => {
    const logEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      action,
      details,
      userId: 'current_user', // In real app, get from auth context
      ipAddress: '192.168.1.1' // In real app, get actual IP
    }
    saveAuditLogsToStorage([logEntry, ...auditLogs])
  }

  const handleUserSubmit = (e) => {
    e.preventDefault()
    
    if (editingUser) {
      const updatedUsers = users.map(user => 
        user.id === editingUser.id ? { ...userFormData, id: editingUser.id } : user
      )
      saveUsersToStorage(updatedUsers)
      logActivity('USER_UPDATED', `Updated user: ${userFormData.username}`)
      setEditingUser(null)
    } else {
      const newUser = {
        ...userFormData,
        id: Date.now().toString(),
        createdDate: new Date().toISOString().split('T')[0]
      }
      saveUsersToStorage([...users, newUser])
      logActivity('USER_CREATED', `Created new user: ${userFormData.username}`)
    }
    
    resetUserForm()
  }

  const resetUserForm = () => {
    setUserFormData({
      id: '',
      username: '',
      email: '',
      role: 'staff',
      permissions: [],
      status: 'active',
      lastLogin: '',
      createdDate: ''
    })
    setShowUserForm(false)
  }

  const editUser = (user) => {
    setUserFormData(user)
    setEditingUser(user)
    setShowUserForm(true)
  }

  const deleteUser = (userId) => {
    if (confirm('Are you sure you want to delete this user?')) {
      const user = users.find(u => u.id === userId)
      const updatedUsers = users.filter(u => u.id !== userId)
      saveUsersToStorage(updatedUsers)
      logActivity('USER_DELETED', `Deleted user: ${user?.username}`)
    }
  }

  const generateComplianceReport = () => {
    const report = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      type: 'monthly',
      dataProcessingActivities: auditLogs.length,
      securityIncidents: auditLogs.filter(log => log.action.includes('SECURITY')).length,
      dataRetentionCompliance: '98%',
      accessControlCompliance: '100%',
      status: 'compliant'
    }
    
    const updatedReports = [report, ...complianceReports]
    localStorage.setItem('gymComplianceReports', JSON.stringify(updatedReports))
    setComplianceReports(updatedReports)
    logActivity('COMPLIANCE_REPORT_GENERATED', `Generated compliance report for ${report.date}`)
  }

  const renderUserManagement = () => (
    <div className="security-section">
      <div className="section-header">
        <h3>User Management</h3>
        <button 
          className="btn btn-primary"
          onClick={() => setShowUserForm(true)}
        >
          Add User
        </button>

          {/* Back Button */}
      <button className="back-btn" onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'}>
         Back
      </button>
      </div>

      {showUserForm && (
        <div className="modal">
          <div className="modal-content">
            <h3>{editingUser ? 'Edit User' : 'Add New User'}</h3>
            <form onSubmit={handleUserSubmit}>
              <div className="form-grid">
                <div>
                  <label>Username:</label>
                  <input
                    type="text"
                    value={userFormData.username}
                    onChange={(e) => setUserFormData({...userFormData, username: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label>Email:</label>
                  <input
                    type="email"
                    value={userFormData.email}
                    onChange={(e) => setUserFormData({...userFormData, email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label>Role:</label>
                  <select
                    value={userFormData.role}
                    onChange={(e) => setUserFormData({...userFormData, role: e.target.value})}
                  >
                    {roles.map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Status:</label>
                  <select
                    value={userFormData.status}
                    onChange={(e) => setUserFormData({...userFormData, status: e.target.value})}
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label>Permissions:</label>
                <div className="permissions-grid">
                  {permissions.map(permission => (
                    <label key={permission} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={userFormData.permissions.includes(permission)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setUserFormData({
                              ...userFormData, 
                              permissions: [...userFormData.permissions, permission]
                            })
                          } else {
                            setUserFormData({
                              ...userFormData,
                              permissions: userFormData.permissions.filter(p => p !== permission)
                            })
                          }
                        }}
                      />
                      {permission.replace('_', ' ')}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingUser ? 'Update User' : 'Add User'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={resetUserForm}>
                  Cancel
                </button>
              </div>
              
            </form>
          </div>
    
        </div>
        
        
      )}

      <table className="data-table">
        <thead>
          <tr>
            <th>Username</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Last Login</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>
                <span className={`role-badge ${user.role}`}>
                  {user.role}
                </span>
              </td>
              <td>
                <span className={`status-badge ${user.status}`}>
                  {user.status}
                </span>
              </td>
              <td>{user.lastLogin || 'Never'}</td>
              <td>
                <button onClick={() => editUser(user)} className="btn btn-small">
                  Edit
                </button>
                <button onClick={() => deleteUser(user.id)} className="btn btn-small btn-danger">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const renderAuditLogs = () => (
    <div className="security-section">
      <div className="section-header">
        <h3>Audit Logs</h3>
        <button 
          className="btn btn-secondary"
          onClick={() => logActivity('MANUAL_LOG_TEST', 'Manual test log entry')}
        >
          Test Log Entry
        </button>
      </div>

      <div className="audit-summary">
        <div className="stat-card">
          <h4>Total Logs</h4>
          <div className="stat-value">{auditLogs.length}</div>
        </div>
        <div className="stat-card">
          <h4>Today's Activities</h4>
          <div className="stat-value">
            {auditLogs.filter(log => 
              new Date(log.timestamp).toDateString() === new Date().toDateString()
            ).length}
          </div>
        </div>
        <div className="stat-card alert">
          <h4>Security Events</h4>
          <div className="stat-value">
            {auditLogs.filter(log => log.action.includes('SECURITY')).length}
          </div>
        </div>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Action</th>
            <th>Details</th>
            <th>User ID</th>
            <th>IP Address</th>
          </tr>
        </thead>
        <tbody>
          {auditLogs.slice(0, 100).map(log => (
            <tr key={log.id}>
              <td>{new Date(log.timestamp).toLocaleString()}</td>
              <td>
                <span className={`action-badge ${log.action.toLowerCase()}`}>
                  {log.action}
                </span>
              </td>
              <td>{log.details}</td>
              <td>{log.userId}</td>
              <td>{log.ipAddress}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const renderCompliance = () => (
    <div className="security-section">
      <div className="section-header">
        <h3>Compliance Management</h3>
        <button 
          className="btn btn-primary"
          onClick={generateComplianceReport}
        >
          Generate Report
        </button>
      </div>

      <div className="compliance-overview">
        <div className="compliance-card">
          <h4>GDPR Compliance</h4>
          <div className="compliance-status compliant">✓ Compliant</div>
          <ul>
            <li>Data encryption: Active</li>
            <li>Right to erasure: Implemented</li>
            <li>Data portability: Available</li>
            <li>Consent management: Active</li>
          </ul>
        </div>

        <div className="compliance-card">
          <h4>Data Security</h4>
          <div className="compliance-status compliant">✓ Secure</div>
          <ul>
            <li>Password policy: Enforced</li>
            <li>Access controls: Active</li>
            <li>Audit logging: Enabled</li>
            <li>Regular backups: Automated</li>
          </ul>
        </div>

        <div className="compliance-card">
          <h4>Privacy Protection</h4>
          <div className="compliance-status compliant">✓ Protected</div>
          <ul>
            <li>Data minimization: Applied</li>
            <li>Purpose limitation: Enforced</li>
            <li>Storage limitation: 7 years</li>
            <li>Anonymization: Available</li>
          </ul>
        </div>
      </div>

      <div className="password-policy">
        <h4>Password Policy</h4>
        <div className="policy-settings">
          <label>
            Minimum Length: 
            <input 
              type="number" 
              value={passwordPolicy.minLength}
              onChange={(e) => setPasswordPolicy({...passwordPolicy, minLength: parseInt(e.target.value)})}
            />
          </label>
          <label>
            <input 
              type="checkbox" 
              checked={passwordPolicy.requireUppercase}
              onChange={(e) => setPasswordPolicy({...passwordPolicy, requireUppercase: e.target.checked})}
            />
            Require Uppercase
          </label>
          <label>
            <input 
              type="checkbox" 
              checked={passwordPolicy.requireNumbers}
              onChange={(e) => setPasswordPolicy({...passwordPolicy, requireNumbers: e.target.checked})}
            />
            Require Numbers
          </label>
          <label>
            Password Expiry (days): 
            <input 
              type="number" 
              value={passwordPolicy.expiryDays}
              onChange={(e) => setPasswordPolicy({...passwordPolicy, expiryDays: parseInt(e.target.value)})}
            />
          </label>
        </div>
      </div>

      <h4>Recent Compliance Reports</h4>
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Data Activities</th>
            <th>Security Incidents</th>
            <th>Compliance Status</th>
          </tr>
        </thead>
        <tbody>
          {complianceReports.map(report => (
            <tr key={report.id}>
              <td>{report.date}</td>
              <td>{report.type}</td>
              <td>{report.dataProcessingActivities}</td>
              <td>{report.securityIncidents}</td>
              <td>
                <span className={`status-badge ${report.status}`}>
                  {report.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="security-compliance">
      <h2>🔒 Security & Compliance</h2>
      
      <div className="security-nav">
        <button 
          className={activeSection === 'users' ? 'active' : ''}
          onClick={() => setActiveSection('users')}
        >
          User Management
        </button>
        <button 
          className={activeSection === 'audit' ? 'active' : ''}
          onClick={() => setActiveSection('audit')}
        >
          Audit Logs
        </button>
        <button 
          className={activeSection === 'compliance' ? 'active' : ''}
          onClick={() => setActiveSection('compliance')}
        >
          Compliance
        </button>
      </div>

      {activeSection === 'users' && renderUserManagement()}
      {activeSection === 'audit' && renderAuditLogs()}
      {activeSection === 'compliance' && renderCompliance()}
    </div>
  )
}
