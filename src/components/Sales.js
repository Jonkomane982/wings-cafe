// components/Sales.js
import React, { useState, useEffect, useCallback } from 'react';
import { getProducts } from '../services/dataService';
import './Sales.css';

const Sales = ({ products, addSale, sales }) => {
  const [saleItems, setSaleItems] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [discount, setDiscount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState({});

  // Load products from dataService using useCallback to memoize the function
  const loadProducts = useCallback(() => {
    try {
      const allProducts = getProducts();
      // Note: We can't directly modify the products prop, so we'll work with what we have
      // The products prop should already contain the data from the parent component
      console.log('Products loaded:', allProducts.length);
    } catch (error) {
      console.error('Error loading products:', error);
      alert('Failed to load products');
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]); // Now loadProducts is included in the dependency array

  // Toggle category expansion
  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  // Add product to cart
  const addToCart = (product) => {
    const existingItem = saleItems.find(item => item.productId === product.id);
    
    if (existingItem) {
      // Increase quantity if already in cart
      setSaleItems(saleItems.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price }
          : item
      ));
    } else {
      // Add new item to cart
      setSaleItems([...saleItems, {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        total: product.price,
        image: product.image || '/images/default-food.jpg'
      }]);
    }
  };

  // Update cart item quantity
  const updateCartQuantity = (id, quantity) => {
    if (quantity <= 0) {
      // Remove item if quantity is 0
      setSaleItems(saleItems.filter(item => item.productId !== id));
    } else {
      // Update quantity
      setSaleItems(saleItems.map(item => 
        item.productId === id 
          ? { ...item, quantity: quantity, total: quantity * item.price }
          : item
      ));
    }
  };

  // Remove item from cart
  const removeFromCart = (id) => {
    setSaleItems(saleItems.filter(item => item.productId !== id));
  };

  // Calculate cart total
  const cartTotal = saleItems.reduce((sum, item) => sum + item.total, 0);
  const discountAmount = (cartTotal * discount) / 100;
  const finalTotal = cartTotal - discountAmount;

  // Complete sale
  const completeSale = async () => {
    try {
      if (saleItems.length === 0) {
        alert('Please add items to the sale');
        return;
      }

      // Process the sale using the addSale prop function
      const saleData = {
        customerName: customerName || 'Walk-in Customer',
        items: saleItems,
        discount: discount,
        paymentMethod: paymentMethod
      };
      
      const newSale = await addSale(saleData);
      
      if (newSale) {
        // Clear cart and show success
        setSaleItems([]);
        setCustomerName('');
        setDiscount(0);
        setPaymentMethod('cash');
        
        // Show success message
        alert('Sale completed successfully!');
        
        // Reload products to update stock levels
        loadProducts();
      }
    } catch (error) {
      console.error('Error completing sale:', error);
      alert('Failed to complete sale: ' + error.message);
    }
  };

  // Filter products based on search term
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group products by category
  const productsByCategory = filteredProducts.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = [];
    }
    acc[product.category].push(product);
    return acc;
  }, {});

  // Get all unique categories
  const categories = Object.keys(productsByCategory);
  
  // Create a 2x3 grid of categories
  const categoryGrid = [];
  for (let i = 0; i < 2; i++) {
    const row = [];
    for (let j = 0; j < 3; j++) {
      const index = i * 3 + j;
      if (index < categories.length) {
        row.push(categories[index]);
      } else {
        row.push(null);
      }
    }
    categoryGrid.push(row);
  }

  // Recent sales (last 10) - handle both old and new sales structures
  const recentSales = sales.slice(-10).reverse().map(sale => {
    // Handle both old and new sales data structures
    if (sale.items && Array.isArray(sale.items)) {
      // New structure with items array
      return {
        ...sale,
        itemCount: sale.items.length,
        total: sale.total || sale.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      };
    } else {
      // Old structure with individual product
      return {
        ...sale,
        itemCount: 1,
        total: sale.total || (sale.price * sale.quantity)
      };
    }
  });

  return (
    <div className="sales">
      <div className="page-header">
        <h1>Point of Sale</h1>
      </div>

      <div className="sales-layout">
        {/* Product Grid */}
        <div className="product-grid-container">
          <h2>Products</h2>
          
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          
          <div className="category-grid">
            {categoryGrid.map((row, rowIndex) => (
              <div key={rowIndex} className="category-row">
                {row.map((category, colIndex) => (
                  <div key={colIndex} className="category-cell">
                    {category ? (
                      <div className={`category-card ${expandedCategories[category] ? 'expanded' : ''}`}>
                        <div 
                          className="category-header" 
                          onClick={() => toggleCategory(category)}
                        >
                          <h3>{category}</h3>
                          <span className="toggle-icon">
                            {expandedCategories[category] ? '−' : '+'}
                          </span>
                        </div>
                        
                        {expandedCategories[category] && (
                          <div className="product-list">
                            {productsByCategory[category].map(product => (
                              <div 
                                key={product.id} 
                                className={`product-item ${product.quantity <= product.minStock ? 'low-stock' : ''}`}
                                onClick={() => addToCart(product)}
                              >
                                <div className="product-image-small">
                                  <img 
                                    src={product.image || '/images/default-food.jpg'} 
                                    alt={product.name}
                                    onError={(e) => {
                                      e.target.src = '/images/default-food.jpg';
                                    }}
                                  />
                                </div>
                                <span className="product-name">{product.name}</span>
                                <span className="product-price">R{product.price.toFixed(2)}</span>
                                <span className={product.quantity <= product.minStock ? 'stock-warning' : 'stock-ok'}>
                                  {product.quantity} in stock
                                </span>
                                {product.quantity <= product.minStock && (
                                  <span className="low-stock-indicator">Low Stock</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="category-card empty">
                        <p>No category</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Shopping Cart */}
        <div className="cart-container">
          <h2>Carry out Sales</h2>
          
          <div className="cart-card">
            {saleItems.length === 0 ? (
              <div className="empty-cart">
                <p>No product is selected</p>
                <p>Select products from the grid to add them to your cart</p>
              </div>
            ) : (
              <>
                <div className="customer-info">
                  <h3>Customer Information</h3>
                  <input
                    type="text"
                    placeholder="Customer Name (optional)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="customer-input"
                  />
                </div>
                
                <div className="cart-items">
                  {saleItems.map(item => (
                    <div key={item.productId} className="cart-item">
                      <div className="item-image">
                        <img 
                          src={item.image} 
                          alt={item.name}
                          onError={(e) => {
                            e.target.src = '/images/default-food.jpg';
                          }}
                        />
                      </div>
                      <div className="item-info">
                        <div className="item-name">{item.name}</div>
                        <div className="item-price">R{item.price.toFixed(2)} each</div>
                      </div>
                      
                      <div className="item-controls">
                        <button 
                          className="quantity-btn"
                          onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                        >
                          -
                        </button>
                        
                        <span className="item-quantity">{item.quantity}</span>
                        
                        <button 
                          className="quantity-btn"
                          onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                          disabled={products.find(p => p.id === item.productId)?.quantity <= item.quantity}
                        >
                          +
                        </button>
                        
                        <div className="item-total">R{item.total.toFixed(2)}</div>
                        
                        <button 
                          className="remove-btn"
                          onClick={() => removeFromCart(item.productId)}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="discount-section">
                  <h3>Discount</h3>
                  <div className="discount-controls">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={discount}
                      onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                      placeholder="Discount %"
                      className="discount-input"
                    />
                    <span className="discount-amount">-R{discountAmount.toFixed(2)}</span>
                  </div>
                </div>
                
                <div className="payment-section">
                  <h3>Payment Method</h3>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="payment-select"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="mobile">Mobile Payment</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div className="cart-total">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>R{cartTotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="total-row discount">
                      <span>Discount ({discount}%):</span>
                      <span>-R{discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="total-row final-total">
                    <span>Total:</span>
                    <span>R{finalTotal.toFixed(2)}</span>
                  </div>
                </div>
                
                <button 
                  className="btn btn-primary checkout-btn"
                  onClick={completeSale}
                >
                  Complete Sale
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="recent-sales-section">
        <h2>Recent Sales</h2>
        {recentSales.length === 0 ? (
          <div className="empty-recent-sales">
            <p>No recent sales</p>
          </div>
        ) : (
          <div className="recent-sales-list">
            {recentSales.map(sale => (
              <div key={sale.id} className="recent-sale-item">
                <div className="sale-header">
                  <span className="sale-id">Sale #{sale.id}</span>
                  <span className="sale-date">
                    {new Date(sale.date || sale.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <div className="sale-details">
                  <span className="customer">{sale.customerName || 'Walk-in Customer'}</span>
                  <span className="items">{sale.itemCount} items</span>
                  <span className="total">R{sale.total.toFixed(2)}</span>
                  <span className="payment">{sale.paymentMethod}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Sales;