// components/Inventory.js
import React, { useState } from 'react';
import { uploadProductImage } from '../services/dataService';
import './Inventory.css';

const Inventory = ({ products, restockProduct, updateProduct }) => {
  const [restockQuantities, setRestockQuantities] = useState({});
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Filter products based on search term and low stock filter
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLowStock = !filterLowStock || product.quantity <= product.minStock;
    return matchesSearch && matchesLowStock;
  });

  // Handle restock quantity changes
  const handleQuantityChange = (productId, quantity) => {
    setRestockQuantities(prev => ({
      ...prev,
      [productId]: parseInt(quantity) || 0
    }));
  };

  // Handle restock
  const handleRestock = (productId) => {
    const quantity = restockQuantities[productId] || 0;
    if (quantity > 0) {
      restockProduct(productId, quantity);
      setRestockQuantities(prev => ({
        ...prev,
        [productId]: 0
      }));
    }
  };

  // Handle image file selection - accept all image types
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check if file is an image (support all image types including WEBP)
      if (!file.type.match('image.*')) {
        alert('Please select an image file (JPEG, PNG, WEBP, GIF, etc.)');
        return;
      }
      
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload image and update product - supports all image types
  const handleImageUpload = async () => {
    if (!imageFile || !editingProduct) return;
    
    setUploading(true);
    try {
      const base64Image = await uploadProductImage(imageFile);
      
      // Update product with new image - ensure we have the product ID
      const productId = editingProduct.id;
      if (!productId) {
        throw new Error('Product ID is missing');
      }
      
      const success = updateProduct(productId, { image: base64Image });
      
      if (success) {
        // Reset image state
        setImageFile(null);
        setImagePreview(null);
        setEditingProduct(null);
        alert('Image updated successfully!');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  // Calculate total inventory value
  const totalValue = products.reduce((sum, product) => sum + (product.price * product.quantity), 0);

  // Calculate low stock items
  const lowStockItems = products.filter(product => product.quantity <= product.minStock).length;

  return (
    <div className="inventory">
      <div className="section-header">
        <h2>Inventory Management</h2>
        <div className="inventory-stats">
          <div className="stat-card">
            <h3>Total Products</h3>
            <p>{products.length}</p>
          </div>
          <div className="stat-card">
            <h3>Low Stock Items</h3>
            <p className={lowStockItems > 0 ? 'warning' : ''}>{lowStockItems}</p>
          </div>
          <div className="stat-card">
            <h3>Total Inventory Value</h3>
            <p>R{totalValue.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="inventory-controls">
        <input
          type="text"
          placeholder="Search inventory..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={filterLowStock}
            onChange={(e) => setFilterLowStock(e.target.checked)}
          />
          Show only low stock items
        </label>
      </div>

      {/* Image Upload Modal */}
      {editingProduct && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Update Product Image</h3>
              <button 
                onClick={() => {
                  setEditingProduct(null);
                  setImageFile(null);
                  setImagePreview(null);
                }}
                className="modal-close"
              >
                &times;
              </button>
            </div>
            
            <p className="modal-subtitle">Editing: {editingProduct.name} (ID: {editingProduct.id})</p>
            
            <div className="image-upload-section">
              <div className="image-preview">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="preview-image" />
                ) : (
                  <img 
                    src={editingProduct.image || '/images/default-food.jpg'} 
                    alt={editingProduct.name}
                    className="preview-image"
                    onError={(e) => {
                      e.target.src = '/images/default-food.jpg';
                    }}
                  />
                )}
              </div>
              
              <div className="file-info">
                {imageFile && (
                  <p>
                    <strong>Selected file:</strong> {imageFile.name} 
                    <br />
                    <strong>Type:</strong> {imageFile.type} 
                    <br />
                    <strong>Size:</strong> {(imageFile.size / 1024).toFixed(2)} KB
                  </p>
                )}
              </div>
              
              <div className="upload-controls">
                <label className="file-input-label">
                  <input
                    type="file"
                    accept="image/*"  // Accept all image types
                    onChange={handleImageSelect}
                    className="file-input"
                  />
                  <i className="fas fa-upload"></i> Choose Image
                </label>
                
                {imageFile && (
                  <button
                    onClick={handleImageUpload}
                    disabled={uploading}
                    className="btn btn-primary"
                  >
                    {uploading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i> Uploading...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save"></i> Save Image
                      </>
                    )}
                  </button>
                )}
                
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setImageFile(null);
                    setImagePreview(null);
                  }}
                  className="btn btn-secondary"
                >
                  <i className="fas fa-times"></i> Cancel
                </button>
              </div>
              
              <div className="supported-formats">
                <p>
                  <small>
                    Supported formats: JPEG, PNG, WEBP, GIF, BMP, TIFF, SVG
                  </small>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Table */}
      <div className="inventory-table-container">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Product Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Current Stock</th>
              <th>Min Stock</th>
              <th>Price</th>
              <th>Stock Value</th>
              <th>Restock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(product => {
              const isLowStock = product.quantity <= product.minStock;
              const stockValue = product.price * product.quantity;
              
              return (
                <tr key={product.id} className={isLowStock ? 'low-stock' : ''}>
                  <td>
                    <div className="product-image-cell">
                      <img 
                        src={product.image || '/images/default-food.jpg'} 
                        alt={product.name}
                        className="product-thumbnail"
                        onError={(e) => {
                          e.target.src = '/images/default-food.jpg';
                        }}
                      />
                      <button
                        onClick={() => setEditingProduct(product)}
                        className="btn-edit-image"
                        title="Change image"
                      >
                        <i className="fas fa-camera"></i>
                      </button>
                    </div>
                  </td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>
                    <span className={`stock-quantity ${isLowStock ? 'low' : ''}`}>
                      {product.quantity}
                    </span>
                  </td>
                  <td>{product.minStock}</td>
                  <td>R{product.price.toFixed(2)}</td>
                  <td>R{stockValue.toFixed(2)}</td>
                  <td>
                    <div className="restock-controls">
                      <input
                        type="number"
                        min="1"
                        value={restockQuantities[product.id] || ''}
                        onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                        placeholder="Qty"
                        className="restock-input"
                      />
                      <button
                        onClick={() => handleRestock(product.id)}
                        className="btn btn-primary btn-sm"
                        disabled={!restockQuantities[product.id] || restockQuantities[product.id] <= 0}
                      >
                        Add
                      </button>
                    </div>
                  </td>
                  <td>
                    <button
                      onClick={() => handleRestock(product.id, product.minStock * 2)}
                      className="btn btn-secondary btn-sm"
                    >
                      Quick Restock
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filteredProducts.length === 0 && (
        <div className="empty-state">
          <p>No inventory items found. {searchTerm || filterLowStock ? 'Try adjusting your search or filters.' : 'Add products to get started!'}</p>
        </div>
      )}

      {/* Inventory Summary */}
      <div className="inventory-summary">
        <h3>Inventory Summary</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">Total Products:</span>
            <span className="summary-value">{products.length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Inventory Value:</span>
            <span className="summary-value">R{totalValue.toFixed(2)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Low Stock Items:</span>
            <span className="summary-value warning">{lowStockItems}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Average Stock Level:</span>
            <span className="summary-value">
              {products.length > 0 
                ? Math.round(products.reduce((sum, p) => sum + p.quantity, 0) / products.length)
                : 0
              }
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;