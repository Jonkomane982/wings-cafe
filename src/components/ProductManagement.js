// components/ProductManagement.js
import React, { useState, useEffect } from 'react';
import './ProductManagement.css';

const ProductManagement = ({ products, addProduct, updateProduct, deleteProduct, selectedProduct, setSelectedProduct }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    quantity: '',
    minStock: '',
    image: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });

  // Scroll to and highlight the selected product when it changes
  useEffect(() => {
    if (selectedProduct) {
      // Find the product card element and scroll to it
      const productElement = document.getElementById(`product-${selectedProduct.id}`);
      if (productElement) {
        // Wait a moment for the component to render
        setTimeout(() => {
          productElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Add a temporary highlight effect
          productElement.classList.add('highlighted');
          
          // Remove highlight after 3 seconds
          setTimeout(() => {
            productElement.classList.remove('highlighted');
          }, 3000);
        }, 100);
      }
    }
  }, [selectedProduct]);

  // Filter products based on search term and category
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Sort products
  const sortedProducts = React.useMemo(() => {
    let sortableItems = [...filteredProducts];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredProducts, sortConfig]);

  // Handle sort request
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Get unique categories
  const categories = ['All', ...new Set(products.map(product => product.category))];

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    const productData = {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity),
      minStock: parseInt(formData.minStock),
      image: formData.image
    };

    if (editingProduct) {
      // Update existing product
      const success = updateProduct(editingProduct.id, productData);
      if (success) {
        resetForm();
      }
    } else {
      // Add new product
      const success = addProduct(productData);
      if (success) {
        resetForm();
      }
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: '',
      price: '',
      quantity: '',
      minStock: '',
      image: ''
    });
    setEditingProduct(null);
    setShowForm(false);
    setSelectedProduct(null);
  };

  // Edit product
  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      quantity: product.quantity,
      minStock: product.minStock,
      image: product.image
    });
    setEditingProduct(product);
    setShowForm(true);
    setSelectedProduct(product);
  };

  // Delete product
  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteProduct(id);
      if (selectedProduct && selectedProduct.id === id) {
        setSelectedProduct(null);
      }
    }
  };

  return (
    <div className="product-management">
      <div className="section-header">
        <h2>Product Management</h2>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            setShowForm(!showForm);
            setSelectedProduct(null);
          }}
        >
          {showForm ? 'Cancel' : 'Add New Product'}
        </button>
      </div>

      {/* Search, Filter and Sort Controls */}
      <div className="product-controls">
        <div className="search-filter">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        
        <div className="sort-controls">
          <span>Sort by:</span>
          <select
            value={sortConfig.key || ''}
            onChange={(e) => requestSort(e.target.value)}
            className="sort-select"
          >
            <option value="">Select...</option>
            <option value="name">Name</option>
            <option value="category">Category</option>
            <option value="price">Price</option>
            <option value="quantity">Quantity</option>
          </select>
          <button 
            onClick={() => setSortConfig({ key: sortConfig.key, direction: sortConfig.direction === 'ascending' ? 'descending' : 'ascending' })}
            className="sort-direction-btn"
          >
            {sortConfig.direction === 'ascending' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Product Form */}
      {showForm && (
        <div className="product-form">
          <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Product Name:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category:</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.filter(cat => cat !== 'All').map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label>Description:</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Price (R):</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="form-group">
                <label>Quantity:</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label>Minimum Stock:</label>
                <input
                  type="number"
                  name="minStock"
                  value={formData.minStock}
                  onChange={handleInputChange}
                  min="0"
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Image URL:</label>
              <input
                type="text"
                name="image"
                value={formData.image}
                onChange={handleInputChange}
                placeholder="/images/product.jpg"
              />
            </div>
            
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingProduct ? 'Update Product' : 'Add Product'}
              </button>
              <button type="button" onClick={resetForm} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products Grid */}
      <div className="products-grid">
        {sortedProducts.map(product => {
          const isLowStock = product.quantity <= product.minStock;
          const isOutOfStock = product.quantity === 0;
          const status = isOutOfStock ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'In Stock';
          
          return (
            <div 
              key={product.id} 
              id={`product-${product.id}`}
              className={`product-card ${selectedProduct && selectedProduct.id === product.id ? 'highlighted' : ''} ${isLowStock ? 'low-stock' : ''} ${isOutOfStock ? 'out-of-stock' : ''}`}
            >
              <div className="product-image">
                <img 
                  src={product.image || '/images/default-food.jpg'} 
                  alt={product.name}
                  onError={(e) => {
                    e.target.src = '/images/default-food.jpg';
                  }}
                />
              </div>
              
              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-category">{product.category}</p>
                <p className="product-description">{product.description}</p>
                
                <div className="product-details">
                  <div className="detail-row">
                    <span className="detail-label">Price:</span>
                    <span className="detail-value">R{product.price.toFixed(2)}</span>
                  </div>
                  
                  <div className="detail-row">
                    <span className="detail-label">Quantity:</span>
                    <span className={`detail-value ${isLowStock ? 'warning' : ''} ${isOutOfStock ? 'danger' : ''}`}>
                      {product.quantity}
                    </span>
                  </div>
                  
                  <div className="detail-row">
                    <span className="detail-label">Min:</span>
                    <span className="detail-value">{product.minStock}</span>
                  </div>
                  
                  <div className="detail-row">
                    <span className="detail-label"></span>
                    <span className={`status-badge ${status.toLowerCase().replace(' ', '-')}`}>
                      {status}
                    </span>
                  </div>
                </div>
                
                <div className="product-actions">
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleEdit(product)}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(product.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {sortedProducts.length === 0 && (
        <div className="empty-state">
          <p>No products found. {searchTerm || selectedCategory !== 'All' ? 'Try adjusting your search or filters.' : 'Add your first product!'}</p>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;