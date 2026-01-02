import { useState, useEffect } from 'react'

export default function POSManagement() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [sales, setSales] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [customerInfo, setCustomerInfo] = useState('')
  const [showCheckout, setShowCheckout] = useState(false)

  useEffect(() => {
    const savedProducts = JSON.parse(localStorage.getItem('gymProducts') || '[]')
    const savedSales = JSON.parse(localStorage.getItem('gymSales') || '[]')
    setProducts(savedProducts)
    setSales(savedSales)
  }, [])

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id)
    if (existingItem) {
      setCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, { ...product, quantity: 1 }])
    }
  }

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId)
    } else {
      setCart(cart.map(item => 
        item.id === productId ? { ...item, quantity } : item
      ))
    }
  }

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId))
  }

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const processSale = () => {
    if (cart.length === 0) return

    const sale = {
      id: Date.now().toString(),
      items: cart,
      total: calculateTotal(),
      paymentMethod,
      customerInfo,
      timestamp: new Date().toISOString(),
      date: new Date().toISOString().split('T')[0]
    }

    // Update product quantities
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(item => item.id === product.id)
      if (cartItem) {
        return {
          ...product,
          quantity: product.quantity - cartItem.quantity
        }
      }
      return product
    })

    // Save sale and update inventory
    const updatedSales = [...sales, sale]
    localStorage.setItem('gymSales', JSON.stringify(updatedSales))
    localStorage.setItem('gymProducts', JSON.stringify(updatedProducts))
    
    setSales(updatedSales)
    setProducts(updatedProducts)
    setCart([])
    setCustomerInfo('')
    setShowCheckout(false)
    
    alert('Sale completed successfully!')
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const todaySales = sales.filter(sale => 
    sale.date === new Date().toISOString().split('T')[0]
  )

  const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0)

  return (
    <div className="pos-management">
      <div className="section-header">
        <h2>Point of Sale</h2>
      </div>

      {/* Back Button */}
      <button className="back-btn" onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'}>
         Back
      </button>

      <div className="pos-summary">
        <div className="summary-card">
          <h3>Today's Sales</h3>
          <div className="summary-number">{todaySales.length}</div>
        </div>
        <div className="summary-card">
          <h3>Today's Revenue</h3>
          <div className="summary-number">₹{todayRevenue.toFixed(2)}</div>
        </div>
        <div className="summary-card">
          <h3>Cart Items</h3>
          <div className="summary-number">{cart.reduce((sum, item) => sum + item.quantity, 0)}</div>
        </div>
        <div className="summary-card">
          <h3>Cart Total</h3>
          <div className="summary-number">₹{calculateTotal().toFixed(2)}</div>
        </div>
      </div>
  

      <div className="pos-content">
        <div className="products-section">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="products-grid">
            {filteredProducts.map(product => (
              <div key={product.id} className="product-card">
                <h4>{product.name}</h4>
                <p className="product-category">{product.category}</p>
                <p className="product-price">₹{product.price}</p>
                <p className="product-stock">Stock: {product.quantity}</p>
                <button 
                  onClick={() => addToCart(product)}
                  disabled={product.quantity <= 0}
                  className={product.quantity <= 0 ? 'out-of-stock' : ''}
                >
                  {product.quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="cart-section">
          <h3>Shopping Cart</h3>
          {cart.length === 0 ? (
            <p>Cart is empty</p>
          ) : (
            <>
              <div className="cart-items">
                {cart.map(item => (
                  <div key={item.id} className="cart-item">
                    <div className="item-info">
                      <h4>{item.name}</h4>
                      <p>₹{item.price} each</p>
                    </div>
                    <div className="quantity-controls">
                      <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                    <div className="item-total">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </div>
                    <button 
                      className="remove-btn"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-total">
                <h3>Total: ₹{calculateTotal().toFixed(2)}</h3>
              </div>

              <div className="checkout-section">
                <input
                  type="text"
                  placeholder="Customer info (optional)"
                  value={customerInfo}
                  onChange={(e) => setCustomerInfo(e.target.value)}
                />
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="digital">Digital Payment</option>
                </select>
                <button 
                  className="checkout-btn"
                  onClick={processSale}
                >
                  Complete Sale
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="recent-sales">
        <h3>Recent Sales</h3>
        <div className="sales-table">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Customer</th>
              </tr>
            </thead>
            <tbody>
              {sales.slice(-10).reverse().map(sale => (
                <tr key={sale.id}>
                  <td>{new Date(sale.timestamp).toLocaleTimeString()}</td>
                  <td>{sale.items.reduce((sum, item) => sum + item.quantity, 0)} items</td>
                  <td>₹{sale.total.toFixed(2)}</td>
                  <td>{sale.paymentMethod}</td>
                  <td>{sale.customerInfo || 'Guest'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
