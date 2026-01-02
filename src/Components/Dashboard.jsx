import { useState, useEffect } from 'react';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement, ArcElement } from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    monthlyRevenue: 0,
    expiringSoon: 0,
    avgMembershipDuration: 0,
    renewalRate: 0
  });

  const [chartData, setChartData] = useState({
    membershipTrends: null,
    revenueTrends: null,
    membershipTypes: null,
    durationDistribution: null,
    memberRetention: null
  });

  useEffect(() => {
    // Calculate stats from localStorage data
    const members = JSON.parse(localStorage.getItem('gymMembers') || '[]');
    const billings = JSON.parse(localStorage.getItem('gymBillings') || '[]');
    
    const activeMembers = members.filter(m => m.status === 'active');
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyRevenue = billings
      .filter(b => {
        const billDate = new Date(b.date);
        return billDate.getMonth() === currentMonth && billDate.getFullYear() === currentYear;
      })
      .reduce((sum, b) => sum + b.amount, 0);

    const expiringSoon = members.filter(m => {
      if (m.status !== 'active') return false;
      const expiryDate = new Date(m.membershipExpiry);
      const today = new Date();
      const daysUntilExpiry = (expiryDate - today) / (1000 * 60 * 60 * 24);
      return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
    }).length;

    // Calculate average membership duration (in months)
    const durations = activeMembers.map(m => {
      const joinDate = new Date(m.joinDate);
      const now = new Date();
      return (now.getFullYear() - joinDate.getFullYear()) * 12 + (now.getMonth() - joinDate.getMonth());
    });
    const avgDuration = durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;

    // Calculate renewal rate (simplified)
    const renewedMembers = members.filter(m => m.renewalCount > 0).length;
    const renewalRate = members.length > 0 ? (renewedMembers / members.length) * 100 : 0;

    setStats({
      totalMembers: members.length,
      activeMembers: activeMembers.length,
      monthlyRevenue,
      expiringSoon,
      avgMembershipDuration: avgDuration.toFixed(1),
      renewalRate: renewalRate.toFixed(1)
    });

    // Prepare chart data
    prepareChartData(members, billings, activeMembers);
  }, []);

  const prepareChartData = (members, billings, activeMembers) => {
    // Membership trends over last 12 months
    const months = [];
    const memberCounts = [];
    const revenueData = [];
    const newMemberData = [];
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthYear = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
      months.push(monthYear);
      
      // Count active members each month
      memberCounts.push(
        members.filter(m => {
          const joinDate = new Date(m.joinDate);
          const expiryDate = new Date(m.membershipExpiry);
          return joinDate <= date && expiryDate >= date;
        }).length
      );
      
      // Calculate revenue for each month
      revenueData.push(
        billings
          .filter(b => {
            const billDate = new Date(b.date);
            return billDate.getMonth() === date.getMonth() && billDate.getFullYear() === date.getFullYear();
          })
          .reduce((sum, b) => sum + b.amount, 0)
      );

      // New members each month
      newMemberData.push(
        members.filter(m => {
          const joinDate = new Date(m.joinDate);
          return joinDate.getMonth() === date.getMonth() && joinDate.getFullYear() === date.getFullYear();
        }).length
      );
    }
    
    // Membership types distribution
    const membershipTypes = {};
    activeMembers.forEach(m => {
      membershipTypes[m.membershipType] = (membershipTypes[m.membershipType] || 0) + 1;
    });
    
    // Membership duration distribution
    const durationRanges = ['0-3', '3-6', '6-12', '12-24', '24+'];
    const durationCounts = [0, 0, 0, 0, 0];
    
    activeMembers.forEach(m => {
      const joinDate = new Date(m.joinDate);
      const now = new Date();
      const monthsActive = (now.getFullYear() - joinDate.getFullYear()) * 12 + (now.getMonth() - joinDate.getMonth());
      
      if (monthsActive <= 3) durationCounts[0]++;
      else if (monthsActive <= 6) durationCounts[1]++;
      else if (monthsActive <= 12) durationCounts[2]++;
      else if (monthsActive <= 24) durationCounts[3]++;
      else durationCounts[4]++;
    });
    
    // Member retention (simplified)
    const retentionData = {
      labels: ['New', 'Renewed Once', 'Renewed Twice+'],
      data: [
        members.filter(m => m.renewalCount === 0).length,
        members.filter(m => m.renewalCount === 1).length,
        members.filter(m => m.renewalCount > 1).length
      ]
    };
    
    setChartData({
      membershipTrends: {
        labels: months,
        datasets: [
          {
            label: 'Active Members',
            data: memberCounts,
            backgroundColor: 'rgba(54, 162, 235, 0.5)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1
          },
          {
            label: 'New Members',
            data: newMemberData,
            backgroundColor: 'rgba(75, 192, 192, 0.5)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1
          }
        ]
      },
      revenueTrends: {
        labels: months,
        datasets: [
          {
            label: 'Monthly Revenue ($)',
            data: revenueData,
            backgroundColor: 'rgba(153, 102, 255, 0.5)',
            borderColor: 'rgba(153, 102, 255, 1)',
            borderWidth: 1,
            tension: 0.1
          }
        ]
      },
      membershipTypes: {
        labels: Object.keys(membershipTypes),
        datasets: [
          {
            label: 'Membership Types',
            data: Object.values(membershipTypes),
            backgroundColor: [
              'rgba(255, 99, 132, 0.5)',
              'rgba(54, 162, 235, 0.5)',
              'rgba(255, 206, 86, 0.5)',
              'rgba(75, 192, 192, 0.5)',
              'rgba(153, 102, 255, 0.5)'
            ],
            borderWidth: 1
          }
        ]
      },
      durationDistribution: {
        labels: durationRanges,
        datasets: [
          {
            label: 'Membership Duration (months)',
            data: durationCounts,
            backgroundColor: [
              'rgba(255, 99, 132, 0.5)',
              'rgba(255, 159, 64, 0.5)',
              'rgba(255, 206, 86, 0.5)',
              'rgba(75, 192, 192, 0.5)',
              'rgba(54, 162, 235, 0.5)'
            ],
            borderWidth: 1
          }
        ]
      },
      memberRetention: {
        labels: retentionData.labels,
        datasets: [
          {
            label: 'Member Retention',
            data: retentionData.data,
            backgroundColor: [
              'rgba(255, 99, 132, 0.5)',
              'rgba(54, 162, 235, 0.5)',
              'rgba(75, 192, 192, 0.5)'
            ],
            borderWidth: 1
          }
        ]
      }
    });
  };

  return (
    <div className="dashboard">
      <h2>Gym Management Dashboard</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Members</h3>
          <div className="stat-number">{stats.totalMembers}</div>
        </div>
        
        <div className="stat-card">
          <h3>Active Members</h3>
          <div className="stat-number">{stats.activeMembers}</div>
          <small>{stats.activeMembers > 0 ? `${((stats.activeMembers/stats.totalMembers)*100).toFixed(1)}% of total` : ''}</small>
        </div>
        
        <div className="stat-card">
          <h3>Monthly Revenue</h3>
          <div className="stat-number">${stats.monthlyRevenue.toLocaleString()}</div>
        </div>
        
        <div className="stat-card alert">
          <h3>Expiring Soon</h3>
          <div className="stat-number">{stats.expiringSoon}</div>
          <small>Members expiring in 7 days</small>
        </div>

        <div className="stat-card">
          <h3>Avg. Duration</h3>
          <div className="stat-number">{stats.avgMembershipDuration}m</div>
          <small>Current active members</small>
        </div>

        <div className="stat-card">
          <h3>Renewal Rate</h3>
          <div className="stat-number">{stats.renewalRate}%</div>
          <small>Members who renewed</small>
        </div>
      </div>

      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="action-btn">Add New Member</button>
          <button className="action-btn">Process Payment</button>
          <button className="action-btn">Generate Report</button>
          <button className="action-btn">Send Reminders</button>
        </div>
      </div>

      <div className="analytics-section">
        <h3>Membership Analytics</h3>
        
        <div className="chart-row">
          <div className="chart-container">
            <h4>Membership Trends</h4>
            {chartData.membershipTrends ? (
              <Bar 
                data={chartData.membershipTrends}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                    tooltip: {
                      callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.raw.toLocaleString()}`;
                        }
                      }
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true
                    }
                  }
                }}
              />
            ) : <p>Loading data...</p>}
          </div>
          
          <div className="chart-container">
            <h4>Revenue Trends</h4>
            {chartData.revenueTrends ? (
              <Line 
                data={chartData.revenueTrends}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top',
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: function(value) {
                          return '$' + value.toLocaleString();
                        }
                      }
                    }
                  }
                }}
              />
            ) : <p>Loading data...</p>}
          </div>
        </div>
        
        <div className="chart-row">
          <div className="chart-container">
            <h4>Membership Types</h4>
            {chartData.membershipTypes ? (
              <Doughnut 
                data={chartData.membershipTypes}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'right',
                    },
                  },
                }}
              />
            ) : <p>Loading data...</p>}
          </div>
          
          <div className="chart-container">
            <h4>Membership Duration</h4>
            {chartData.durationDistribution ? (
              <Pie 
                data={chartData.durationDistribution}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'right',
                    },
                    tooltip: {
                      callbacks: {
                        label: function(context) {
                          return `${context.label} months: ${context.raw} members (${((context.raw/stats.activeMembers)*100).toFixed(1)}%)`;
                        }
                      }
                    }
                  }
                }}
              />
            ) : <p>Loading data...</p>}
          </div>

          <div className="chart-container">
            <h4>Member Retention</h4>
            {chartData.memberRetention ? (
              <Doughnut 
                data={chartData.memberRetention}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'right',
                    },
                    tooltip: {
                      callbacks: {
                        label: function(context) {
                          return `${context.label}: ${context.raw} members (${((context.raw/stats.totalMembers)*100).toFixed(1)}%)`;
                        }
                      }
                    }
                  }
                }}
              />
            ) : <p>Loading data...</p>}
          </div>
        </div>
      </div>
    </div>
  );
}