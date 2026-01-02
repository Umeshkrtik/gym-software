import { useState, useEffect } from 'react'

export default function BillingManagement() {
  const [members, setMembers] = useState([])
  const [billings, setBillings] = useState([])
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [selectedMember, setSelectedMember] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const [paymentData, setPaymentData] = useState({
    memberId: '',
    amount: '',
    paymentMethod: 'cash',
    description: '',
    date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    const savedMembers = JSON.parse(localStorage.getItem('gymMembers') || '[]')
    const savedBillings = JSON.parse(localStorage.getItem('gymBillings') || '[]')
    setMembers(savedMembers)
    setBillings(savedBillings)
  }, [])

  const saveBillingsToStorage = (updatedBillings) => {
    localStorage.setItem('gymBillings', JSON.stringify(updatedBillings))
    setBillings(updatedBillings)
  }

  const handlePaymentSubmit = (e) => {
    e.preventDefault()
    
    const member = members.find(m => m.id === paymentData.memberId)
    if (!member) return

    const newBilling = {
      id: Date.now().toString(),
      ...paymentData,
      memberName: member.name,
      amount: parseFloat(paymentData.amount),
      timestamp: new Date().toISOString()
    }

    saveBillingsToStorage([newBilling, ...billings])
    
    // Reset form
    setPaymentData({
      memberId: '',
      amount: '',
      paymentMethod: 'cash',
      description: '',
      date: new Date().toISOString().split('T')[0]
    })
    setShowPaymentForm(false)
  }

  const generateInvoice = (billing) => {
    const member = members.find(m => m.id === billing.memberId)
    const invoiceContent = `
INVOICE - GymPro Management System
=====================================
Date: ${billing.date}
Invoice ID: ${billing.id}

Member Details:
- Name: ${billing.memberName}
- Email: ${member?.email || 'N/A'}
- Phone: ${member?.phone || 'N/A'}

Payment Details:
- Amount: ₹${billing.amount}
- Method: ${billing.paymentMethod}
- Description: ${billing.description}

Thank you for your payment!
    `
    
    const blob = new Blob([invoiceContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `invoice-${billing.id}.txt`
    a.click()
  }

  const membershipTypes = {
    basic: { name: 'Basic', price: 2999 },
    premium: { name: 'Premium', price: 4999 },
    vip: { name: 'VIP', price: 7999 }
  }

  const handleQuickPayment = (member) => {
    const membershipPrice = membershipTypes[member.membershipType].price
    setPaymentData({
      memberId: member.id,
      amount: membershipPrice.toString(),
      paymentMethod: 'cash',
      description: `Monthly ${membershipTypes[member.membershipType].name} membership fee`,
      date: new Date().toISOString().split('T')[0]
    })
    setShowPaymentForm(true)
  }

  const filteredBillings = billings.filter(billing =>
    billing.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    billing.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalRevenue = billings.reduce((sum, billing) => sum + billing.amount, 0)
  const thisMonthRevenue = billings
    .filter(b => {
      const billDate = new Date(b.date)
      const currentDate = new Date()
      return billDate.getMonth() === currentDate.getMonth() && 
             billDate.getFullYear() === currentDate.getFullYear()
    })
    .reduce((sum, billing) => sum + billing.amount, 0)

  return (
    <div className="billing-management">
      <div className="section-header">
        <h2>Billing Management</h2>
        <button 
          className="add-btn"
          onClick={() => setShowPaymentForm(true)}
        >
          + Record Payment
        </button>
      </div>

      {/* Back Button */}
      <button className="back-btn" onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'}>
         Back
      </button>
     
      <div className="revenue-summary">
        <div className="revenue-card">
          <h3>Total Revenue</h3>
          <div className="revenue-amount">₹{totalRevenue.toFixed(2)}</div>
        </div>
        <div className="revenue-card">
          <h3>This Month</h3>
          <div className="revenue-amount">₹{thisMonthRevenue.toFixed(2)}</div>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search payments by member name or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {showPaymentForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Record Payment</h3>
            <form onSubmit={handlePaymentSubmit}>
              <select
                value={paymentData.memberId}
                onChange={(e) => setPaymentData({...paymentData, memberId: e.target.value})}
                required
              >
                <option value="">Select Member</option>
                {members.map(member => (
                  <option key={member.id} value={member.id}>
                    {member.name} - {membershipTypes[member.membershipType].name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                step="0.01"
                placeholder="Amount"
                value={paymentData.amount}
                onChange={(e) => setPaymentData({...paymentData, amount: e.target.value})}
                required
              />

              <select
                value={paymentData.paymentMethod}
                onChange={(e) => setPaymentData({...paymentData, paymentMethod: e.target.value})}
              >
                <option value="cash">Cash</option>
                <option value="card">Credit/Debit Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="digital_wallet">Digital Wallet</option>
              </select>

              <input
                type="date"
                value={paymentData.date}
                onChange={(e) => setPaymentData({...paymentData, date: e.target.value})}
                required
              />

              <textarea
                placeholder="Description (e.g., Monthly membership fee, Personal training session)"
                value={paymentData.description}
                onChange={(e) => setPaymentData({...paymentData, description: e.target.value})}
                required
              ></textarea>

              <div className="form-actions">
                <button type="submit">Record Payment</button>
                <button type="button" onClick={() => setShowPaymentForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="quick-payments">
        <h3>Quick Membership Payments</h3>
        <div className="members-grid">
          {members.filter(m => m.status === 'active').slice(0, 6).map(member => (
            <div key={member.id} className="member-payment-card">
              <h4>{member.name}</h4>
              <p>{membershipTypes[member.membershipType].name} - ₹{membershipTypes[member.membershipType].price}</p>
              <button onClick={() => handleQuickPayment(member)}>
                Record Payment
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="billing-table">
        <h3>Payment History</h3>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Member</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBillings.map(billing => (
              <tr key={billing.id}>
                <td>{billing.date}</td>
                <td>{billing.memberName}</td>
                <td>₹{billing.amount.toFixed(2)}</td>
                <td>
                  <span className={`payment-method ${billing.paymentMethod}`}>
                    {billing.paymentMethod.replace('_', ' ')}
                  </span>
                </td>
                <td>{billing.description}</td>
                <td>
                  <button onClick={() => generateInvoice(billing)}>
                    Download Invoice
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
