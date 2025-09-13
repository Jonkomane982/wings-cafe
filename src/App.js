// App.js
import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import ProductManagement from './components/ProductManagement';
import Sales from './components/Sales';
import Reports from './components/Reports';
import { getProducts, getSales, addProduct, updateProduct, deleteProduct, addSale, restockProduct, exportData, importData } from './services/dataService';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Load data from database on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      const productsData = getProducts();
      const salesData = getSales();
      setProducts(productsData);
      setSales(salesData);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  // Calculate low stock alerts
  const lowStockAlerts = products.filter(product => product.quantity <= product.minStock);

  // Add a new product
  const handleAddProduct = (productData) => {
    try {
      const newProduct = addProduct(productData);
      if (newProduct) {
        setProducts([...products, newProduct]);
        return true;
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product: ' + error.message);
    }
    return false;
  };

  // Update a product
  const handleUpdateProduct = (id, updatedProduct) => {
    try {
      // Ensure we have a valid ID
      if (!id) {
        throw new Error('Product ID is required');
      }
      
      const updatedProductData = updateProduct(id, updatedProduct);
      if (updatedProductData) {
        setProducts(products.map(p => p.id === id ? updatedProductData : p));
        return true;
      }
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Failed to update product: ' + error.message);
    }
    return false;
  };

  // Delete a product
  const handleDeleteProduct = (id) => {
    try {
      if (deleteProduct(id)) {
        setProducts(products.filter(p => p.id !== id));
        return true;
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product: ' + error.message);
    }
    return false;
  };

  // Add a new sale
  const handleAddSale = (saleData) => {
    try {
      const newSale = addSale(saleData);
      if (newSale) {
        setSales([...sales, newSale]);
        loadData(); // Reload products to reflect updated quantities
        return true;
      }
    } catch (error) {
      console.error('Error adding sale:', error);
      alert('Failed to record sale: ' + error.message);
    }
    return false;
  };

  // Restock a product
  const handleRestockProduct = (id, quantity) => {
    try {
      const updatedProduct = restockProduct(id, quantity);
      if (updatedProduct) {
        setProducts(products.map(p => p.id === id ? updatedProduct : p));
        return true;
      }
    } catch (error) {
      console.error('Error restocking product:', error);
      alert('Failed to restock product: ' + error.message);
    }
    return false;
  };

  // Export data
  const handleExportData = () => {
    try {
      exportData();
      alert('Data exported successfully!');
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Failed to export data: ' + error.message);
    }
  };

  // Import data
  const handleImportData = (event) => {
    const file = event.target.files[0];
    if (file) {
      importData(file)
        .then(() => {
          loadData();
          alert('Data imported successfully!');
        })
        .catch(error => {
          console.error('Error importing data:', error);
          alert('Failed to import data: ' + error.message);
        });
    }
  };

  // Clear all data
  const handleClearAllData = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      localStorage.clear();
      loadData();
      alert('All data has been cleared.');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Wings Cafe Inventory Management System</h1>
        <nav className="app-nav">
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''} 
            onClick={() => {
              setActiveTab('dashboard');
              setSelectedProduct(null);
            }}
          >
            Dashboard
          </button>
          <button 
            className={activeTab === 'inventory' ? 'active' : ''} 
            onClick={() => {
              setActiveTab('inventory');
              setSelectedProduct(null);
            }}
          >
            Inventory
          </button>
          <button 
            className={activeTab === 'products' ? 'active' : ''} 
            onClick={() => {
              setActiveTab('products');
              setSelectedProduct(null);
            }}
          >
            Products
          </button>
          <button 
            className={activeTab === 'sales' ? 'active' : ''} 
            onClick={() => {
              setActiveTab('sales');
              setSelectedProduct(null);
            }}
          >
            Sales
          </button>
          <button 
            className={activeTab === 'reports' ? 'active' : ''} 
            onClick={() => {
              setActiveTab('reports');
              setSelectedProduct(null);
            }}
          >
            Reports
          </button>
        </nav>
      </header>

      <main className="app-main">
        {activeTab === 'dashboard' && (
          <Dashboard 
            products={products} 
            sales={sales} 
            lowStockAlerts={lowStockAlerts}
            setActiveTab={setActiveTab}
            setSelectedProduct={setSelectedProduct}
          />
        )}
        {activeTab === 'inventory' && (
          <Inventory 
            products={products} 
            restockProduct={handleRestockProduct}
            updateProduct={handleUpdateProduct}
          />
        )}
        {activeTab === 'products' && (
          <ProductManagement 
            products={products} 
            addProduct={handleAddProduct} 
            updateProduct={handleUpdateProduct} 
            deleteProduct={handleDeleteProduct}
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
          />
        )}
        {activeTab === 'sales' && (
          <Sales 
            products={products} 
            addSale={handleAddSale} 
            sales={sales} 
          />
        )}
        {activeTab === 'reports' && (
          <Reports 
            products={products} 
            sales={sales} 
            exportData={handleExportData}
            importData={handleImportData}
            clearAllData={handleClearAllData}
          />
        )}
      </main>

      {/* Footer Section */}
      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3>Wings Cafe</h3>
            <p>Inventory Management System</p>
            <p>Streamlining your restaurant operations</p>
          </div>
          
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><button onClick={() => setActiveTab('dashboard')}>Dashboard</button></li>
              <li><button onClick={() => setActiveTab('inventory')}>Inventory</button></li>
              <li><button onClick={() => setActiveTab('products')}>Products</button></li>
              <li><button onClick={() => setActiveTab('sales')}>Sales</button></li>
              <li><button onClick={() => setActiveTab('reports')}>Reports</button></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Contact Info</h4>
            <p>Email: info@wingscafe.com</p>
            <p>Phone: 266 58710887</p>
            <p>Address: 123 Restaurant Street, Food City</p>
          </div>
          
          <div className="footer-section">
            <h4>Business Hours</h4>
            <p>Monday - Friday: 8am - 10pm</p>
            <p>Saturday - Sunday: 9am - 11pm</p>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Wings Cafe. All rights reserved.</p>
          <p>Inventory Management System v3.0</p>
        </div>
      </footer>
    </div>
  );
}

export default App;