// App.jsx
import React, { useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import MembershipManagement from './components/MembershipManagement';
import BillingManagement from './components/BillingManagement';
import SchedulingManagement from './components/SchedulingManagement';
import AttendanceManagement from './components/AttendanceManagement';
import StaffManagement from './components/StaffManagement';
import TrainerTools from './components/TrainerTools';
import WorkoutManagement from './components/WorkoutManagement';
import POSManagement from './components/POSManagement';
import InventoryManagement from './components/InventoryManagement';
import SecurityCompliance from './components/SecurityCompliance';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="gym-app">
      <header className="app-header">
        <div className="header-content">
          <h1>💪 GymPro Management System</h1>
          <div className="user-info">
            {/* <span>Welcome, {user?.name || 'User'}</span> */}
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </div>
        <nav className="nav-tabs">
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={activeTab === 'membership' ? 'active' : ''}
            onClick={() => setActiveTab('membership')}
          >
            👥 Membership
          </button>
          <button 
            className={activeTab === 'billing' ? 'active' : ''}
            onClick={() => setActiveTab('billing')}
          >
            💰 Billing
          </button>
          <button 
            className={activeTab === 'scheduling' ? 'active' : ''}
            onClick={() => setActiveTab('scheduling')}
          >
            📅 Scheduling
          </button>
          <button 
            className={activeTab === 'attendance' ? 'active' : ''}
            onClick={() => setActiveTab('attendance')}
          >
            ✅ Attendance
          </button>
          <button 
            className={activeTab === 'staff' ? 'active' : ''}
            onClick={() => setActiveTab('staff')}
          >
            👨‍💼 Staff
          </button>
          <button 
            className={activeTab === 'trainers' ? 'active' : ''}
            onClick={() => setActiveTab('trainers')}
          >
            🏋️ Trainers
          </button>
          <button 
            className={activeTab === 'workouts' ? 'active' : ''}
            onClick={() => setActiveTab('workouts')}
          >
            🏃 Workouts
          </button>
          <button 
            className={activeTab === 'pos' ? 'active' : ''}
            onClick={() => setActiveTab('pos')}
          >
            🧾 POS
          </button>
          <button 
            className={activeTab === 'inventory' ? 'active' : ''}
            onClick={() => setActiveTab('inventory')}
          >
            📦 Inventory
          </button>
          <button 
            className={activeTab === 'security' ? 'active' : ''}
            onClick={() => setActiveTab('security')}
          >
            🔒 Security
          </button>
        </nav>
      </header>

      <main className="app-content">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'membership' && <MembershipManagement />}
        {activeTab === 'billing' && <BillingManagement />}
        {activeTab === 'scheduling' && <SchedulingManagement />}
        {activeTab === 'attendance' && <AttendanceManagement />}
        {activeTab === 'staff' && <StaffManagement />}
        {activeTab === 'trainers' && <TrainerTools />}
        {activeTab === 'workouts' && <WorkoutManagement />}
        {activeTab === 'pos' && <POSManagement />}
        {activeTab === 'inventory' && <InventoryManagement />}
        {activeTab === 'security' && <SecurityCompliance />}
      </main>
    </div>
  );
}