import { useState, useEffect } from 'react'

export default function InventoryManagement() {
  const [products, setProducts] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'supplements',
    price: '',
    quantity: '',
    minStock: '',
    supplier: '',
    description: '',
    barcode: '',
    status: 'active'
  })

  // ✅ Currency formatter (Indian style with ₹)
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value)
  }

  useEffect(() => {
    const savedProducts = JSON.parse(localStorage.getItem('gymProducts') || '[]')
    setProducts(savedProducts)
  }, [])

  const saveToStorage = (updatedProducts) => {
    localStorage.setItem('gymProducts', JSON.stringify(updatedProducts))
    setProducts(updatedProducts)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (editingProduct) {
      const updatedProducts = products.map(product => 
        product.id === editingProduct.id ? { 
          ...formData, 
          id: editingProduct.id,
          price: parseFloat(formData.price),
          quantity: parseInt(formData.quantity),
          minStock: parseInt(formData.minStock)
        } : product
      )
      saveToStorage(updatedProducts)
      setEditingProduct(null)
    } else {
      const newProduct = {
        ...formData,
        id: Date.now().toString(),
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        minStock: parseInt(formData.minStock),
        dateAdded: new Date().toISOString().split('T')[0]
      }
      saveToStorage([...products, newProduct])
    }
    
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      category: 'supplements',
      price: '',
      quantity: '',
      minStock: '',
      supplier: '',
      description: '',
      barcode: '',
      status: 'active'
    })
    setShowAddForm(false)
  }

  const handleEdit = (product) => {
    setFormData({
      ...product,
      price: product.price.toString(),
      quantity: product.quantity.toString(),
      minStock: product.minStock.toString()
    })
    setEditingProduct(product)
    setShowAddForm(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      const updatedProducts = products.filter(product => product.id !== id)
      saveToStorage(updatedProducts)
    }
  }

  const updateStock = (productId, newQuantity) => {
    const updatedProducts = products.map(product => 
      product.id === productId 
        ? { ...product, quantity: parseInt(newQuantity) }
        : product
    )
    saveToStorage(updatedProducts)
  }

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'supplements', label: 'Supplements' },
    { value: 'equipment', label: 'Equipment' },
    { value: 'apparel', label: 'Apparel' },
    { value: 'accessories', label: 'Accessories' },
    { value: 'beverages', label: 'Beverages' },
    { value: 'snacks', label: 'Snacks' }
  ]

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.supplier.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const lowStockProducts = products.filter(product => product.quantity <= product.minStock)
  const totalValue = products.reduce((sum, product) => sum + (product.price * product.quantity), 0)
  const outOfStockCount = products.filter(product => product.quantity === 0).length

  return (
    <div className="inventory-management">
      <div className="section-header">
        <h2>Inventory Management</h2>
        <button 
          className="add-btn"
          onClick={() => setShowAddForm(true)}
        >
          + Add Product
        </button>
      </div>
      
      {/* Back Button */}
      <button className="back-btn" onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'}>
         Back
      </button>

      <div className="inventory-summary">
        <div className="summary-card">
          <h3>Total Products</h3>
          <div className="summary-number">{products.length}</div>
        </div>
        <div className="summary-card alert">
          <h3>Low Stock Items</h3>
          <div className="summary-number">{lowStockProducts.length}</div>
        </div>
        <div className="summary-card">
          <h3>Out of Stock</h3>
          <div className="summary-number">{outOfStockCount}</div>
        </div>
        <div className="summary-card">
          <h3>Total Value</h3>
          <div className="summary-number">{formatCurrency(totalValue)}</div>
        </div>
      </div>

      {lowStockProducts.length > 0 && (
        <div className="low-stock-alert">
          <h3>⚠️ Low Stock Alert</h3>
          <div className="low-stock-items">
            {lowStockProducts.map(product => (
              <div key={product.id} className="low-stock-item">
                <span>{product.name}</span>
                <span>Stock: {product.quantity}</span>
                <span>Min: {product.minStock}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="inventory-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          {categories.map(cat => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
      </div>

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
                
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  <option value="supplements">Supplements</option>
                  <option value="equipment">Equipment</option>
                  <option value="apparel">Apparel</option>
                  <option value="accessories">Accessories</option>
                  <option value="beverages">Beverages</option>
                  <option value="snacks">Snacks</option>
                </select>
                
                <input
                  type="number"
                  step="0.01"
                  placeholder="Price"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  required
                />
                
                <input
                  type="number"
                  placeholder="Quantity"
                  value={formData.quantity}
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  required
                />
                
                <input
                  type="number"
                  placeholder="Minimum Stock Level"
                  value={formData.minStock}
                  onChange={(e) => setFormData({...formData, minStock: e.target.value})}
                  required
                />
                
                <input
                  type="text"
                  placeholder="Supplier"
                  value={formData.supplier}
                  onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                />
                
                <input
                  type="text"
                  placeholder="Barcode (optional)"
                  value={formData.barcode}
                  onChange={(e) => setFormData({...formData, barcode: e.target.value})}
                />
                
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="active">Active</option>
                  <option value="discontinued">Discontinued</option>
                </select>
              </div>
              
              <textarea
                placeholder="Product Description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows="3"
              ></textarea>
              
              <div className="form-actions">
                <button type="submit">{editingProduct ? 'Update' : 'Add'} Product</button>
                <button type="button" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="products-table">
        <table>
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Min Stock</th>
              <th>Supplier</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(product => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>
                  <span className={`category-badge ${product.category}`}>
                    {product.category}
                  </span>
                </td>
                <td>{formatCurrency(product.price)}</td>
                <td>
                  <div className="stock-control">
                    <input
                      type="number"
                      value={product.quantity}
                      onChange={(e) => updateStock(product.id, e.target.value)}
                      className={product.quantity <= product.minStock ? 'low-stock' : ''}
                    />
                  </div>
                </td>
                <td>{product.minStock}</td>
                <td>{product.supplier}</td>
                <td>
                  <span className={`status-badge ${product.status}`}>
                    {product.status}
                  </span>
                </td>
                <td>
                  <button onClick={() => handleEdit(product)}>Edit</button>
                  <button onClick={() => handleDelete(product.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
