// components/Reports.js
import React, { useState } from 'react';
import './Reports.css';

const Reports = ({ products, sales, exportData, importData, clearAllData }) => {
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [reportType, setReportType] = useState('sales');

  // Filter sales by date range - handle both old and new structures
  const filteredSales = sales.filter(sale => {
    if (!dateRange.start && !dateRange.end) return true;
    
    const saleDate = new Date(sale.date || sale.timestamp);
    const startDate = dateRange.start ? new Date(dateRange.start) : null;
    const endDate = dateRange.end ? new Date(dateRange.end) : null;
    
    if (startDate && endDate) {
      return saleDate >= startDate && saleDate <= endDate;
    } else if (startDate) {
      return saleDate >= startDate;
    } else if (endDate) {
      return saleDate <= endDate;
    }
    
    return true;
  });

  // Calculate report data - handle both old and new sales structures
  const calculateSalesReport = () => {
    const totalSales = filteredSales.length;
    
    // Calculate total revenue - handle both structures
    const totalRevenue = filteredSales.reduce((sum, sale) => {
      if (sale.items && Array.isArray(sale.items)) {
        // New structure with items array
        return sum + (sale.total || sale.items.reduce((itemSum, item) => itemSum + (item.price * item.quantity), 0));
      } else {
        // Old structure with individual product
        return sum + (sale.total || (sale.price * sale.quantity));
      }
    }, 0);
    
    const averageSale = totalSales > 0 ? totalRevenue / totalSales : 0;
    
    // Sales by payment method
    const paymentMethods = {};
    filteredSales.forEach(sale => {
      const method = sale.paymentMethod || 'cash';
      paymentMethods[method] = (paymentMethods[method] || 0) + 1;
    });
    
    return {
      totalSales,
      totalRevenue,
      averageSale,
      paymentMethods
    };
  };

  const calculateInventoryReport = () => {
    const totalProducts = products.length;
    const totalValue = products.reduce((sum, product) => sum + (product.price * product.quantity), 0);
    const lowStockItems = products.filter(product => product.quantity <= product.minStock).length;
    const outOfStockItems = products.filter(product => product.quantity === 0).length;
    
    // Products by category
    const productsByCategory = {};
    products.forEach(product => {
      productsByCategory[product.category] = (productsByCategory[product.category] || 0) + 1;
    });
    
    return {
      totalProducts,
      totalValue,
      lowStockItems,
      outOfStockItems,
      productsByCategory
    };
  };

  const salesReport = calculateSalesReport();
  const inventoryReport = calculateInventoryReport();

  // Handle file import
  const handleFileImport = (event) => {
    importData(event);
    event.target.value = ''; // Reset file input
  };

  // Get top selling products - handle both old and new sales structures
  const productSales = {};
  sales.forEach(sale => {
    // Handle both old and new sales data structures
    if (sale.items && Array.isArray(sale.items)) {
      // New structure with items array
      sale.items.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = { 
            quantity: 0, 
            revenue: 0,
            productId: item.productId
          };
        }
        productSales[item.productId].quantity += item.quantity;
        productSales[item.productId].revenue += item.price * item.quantity;
      });
    } else if (sale.productId) {
      // Old structure with individual product
      if (!productSales[sale.productId]) {
        productSales[sale.productId] = { 
          quantity: 0, 
          revenue: 0,
          productId: sale.productId
        };
      }
      productSales[sale.productId].quantity += sale.quantity;
      productSales[sale.productId].revenue += sale.total || (sale.price * sale.quantity);
    }
  });
  
  // Get current stock for each product
  const topSellingProducts = Object.values(productSales)
    .map(data => { 
      const product = products.find(p => p.id === data.productId) || {};
      return { 
        name: product.name || 'Unknown Product', 
        ...data, 
        stock: product.quantity || 0,
        percentage: salesReport.totalRevenue > 0 ? (data.revenue / salesReport.totalRevenue) * 100 : 0
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  // Get sales by date - handle both old and new structures
  const salesByDate = {};
  sales.forEach(sale => {
    const date = sale.date || new Date(sale.timestamp).toISOString().split('T')[0];
    if (!salesByDate[date]) {
      salesByDate[date] = 0;
    }
    
    if (sale.items && Array.isArray(sale.items)) {
      // New structure with items array
      salesByDate[date] += sale.total || sale.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    } else {
      // Old structure with individual product
      salesByDate[date] += sale.total || (sale.price * sale.quantity);
    }
  });
  
  // Convert to array and sort by date
  const salesData = Object.entries(salesByDate)
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="reports">
      <div className="reports-header">
        <h2>Reports & Analytics</h2>
        
        <div className="report-controls">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="report-type-select"
          >
            <option value="sales">Sales Report</option>
            <option value="inventory">Inventory Report</option>
          </select>
          
          <div className="date-range">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              placeholder="Start Date"
            />
            <span>to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              placeholder="End Date"
            />
          </div>
        </div>
      </div>

      {/* Sales Report */}
      {reportType === 'sales' && (
        <div className="sales-report">
          <h3>Sales Report {dateRange.start || dateRange.end ? `(${dateRange.start || 'Start'} to ${dateRange.end || 'End'})` : ''}</h3>
          
          <div className="report-metrics">
            <div className="metric-card">
              <h4>Total Sales</h4>
              <p>{salesReport.totalSales}</p>
            </div>
            <div className="metric-card">
              <h4>Total Revenue</h4>
              <p>R{salesReport.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="metric-card">
              <h4>Average Sale Value</h4>
              <p>R{salesReport.averageSale.toFixed(2)}</p>
            </div>
            <div className="metric-card">
              <h4>Date Range</h4>
              <p>{dateRange.start || 'Start'} to {dateRange.end || 'End'}</p>
            </div>
          </div>

          {/* Sales by Payment Method */}
          <div className="report-section">
            <h4>Sales by Payment Method</h4>
            <div className="payment-methods">
              {Object.entries(salesReport.paymentMethods).map(([method, count]) => (
                <div key={method} className="payment-method-item">
                  <span className="method-name">{method.toUpperCase()}</span>
                  <span className="method-count">{count} sales</span>
                  <div className="method-bar">
                    <div 
                      className="method-bar-fill"
                      style={{ 
                        width: `${(count / salesReport.totalSales) * 100}%`,
                        maxWidth: '100%'
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Selling Products */}
          <div className="report-section">
            <h4>Top Selling Products</h4>
            {topSellingProducts.length === 0 ? (
              <p className="empty-message">No sales data available</p>
            ) : (
              <div className="table-container">
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Quantity in Stock</th>
                      <th>Units Sold</th>
                      <th>Revenue</th>
                      <th>% of Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topSellingProducts.map((product, index) => (
                      <tr key={index} className={index < 3 ? `top-${index+1}` : ''}>
                        <td>
                          <div className="product-name-cell">
                            {index < 3 && (
                              <i className={`fas fa-trophy trophy-${index+1}`}></i>
                            )}
                            {product.name}
                          </div>
                        </td>
                        <td className="text-center">{product.stock}</td>
                        <td className="text-center">{product.quantity}</td>
                        <td className="text-right">R{product.revenue.toFixed(2)}</td>
                        <td className="text-right">{product.percentage.toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="table-total">
                      <td colSpan="2">Total</td>
                      <td className="text-center">
                        {topSellingProducts.reduce((sum, product) => sum + product.quantity, 0)}
                      </td>
                      <td className="text-right">
                        R{topSellingProducts.reduce((sum, product) => sum + product.revenue, 0).toFixed(2)}
                      </td>
                      <td className="text-right">100%</td>
                      </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>

          {/* Recent Sales */}
          <div className="report-section">
            <h4>Recent Sales</h4>
            {salesData.length === 0 ? (
              <p className="empty-message">No sales data available</p>
            ) : (
              <div className="recent-sales">
                {salesData.slice(0, 10).map((item, index) => {
                  // Get sales for this date
                  const daySales = sales.filter(sale => {
                    const saleDate = sale.date || new Date(sale.timestamp).toISOString().split('T')[0];
                    return saleDate === item.date;
                  });
                  
                  // Calculate items sold for this date
                  const dayItems = daySales.reduce((sum, sale) => {
                    if (sale.items && Array.isArray(sale.items)) {
                      return sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
                    } else {
                      return sum + (sale.quantity || 0);
                    }
                  }, 0);
                  
                  return (
                    <div key={index} className="sales-date-item">
                      <div className="sales-date-header">
                        <i className="fas fa-calendar-day"></i>
                        <div>
                          <h4>{item.date}</h4>
                          <p>{daySales.length} transactions • {dayItems} items sold</p>
                        </div>
                      </div>
                      <div className="sales-date-total">
                        R{item.total.toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inventory Report */}
      {reportType === 'inventory' && (
        <div className="inventory-report">
          <h3>Inventory Report</h3>
          
          <div className="report-metrics">
            <div className="metric-card">
              <h4>Total Products</h4>
              <p>{inventoryReport.totalProducts}</p>
            </div>
            <div className="metric-card">
              <h4>Total Inventory Value</h4>
              <p>R{inventoryReport.totalValue.toFixed(2)}</p>
            </div>
            <div className="metric-card warning">
              <h4>Low Stock Items</h4>
              <p>{inventoryReport.lowStockItems}</p>
            </div>
            <div className="metric-card danger">
              <h4>Out of Stock Items</h4>
              <p>{inventoryReport.outOfStockItems}</p>
            </div>
          </div>

          {/* Products by Category */}
          <div className="report-section">
            <h4>Products by Category</h4>
            <div className="category-distribution">
              {Object.entries(inventoryReport.productsByCategory).map(([category, count]) => (
                <div key={category} className="category-item">
                  <span className="category-name">{category}</span>
                  <span className="category-count">{count} products</span>
                  <div className="category-bar">
                    <div 
                      className="category-bar-fill"
                      style={{ 
                        width: `${(count / inventoryReport.totalProducts) * 100}%`,
                        maxWidth: '100%'
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Low Stock Items */}
          <div className="report-section">
            <h4>Low Stock Items</h4>
            <div className="low-stock-items">
              {products
                .filter(product => product.quantity <= product.minStock)
                .map(product => (
                  <div key={product.id} className="low-stock-item">
                    <img 
                      src={product.image || '/images/default-food.jpg'} 
                      alt={product.name}
                      className="low-stock-image"
                      onError={(e) => {
                        e.target.src = '/images/default-food.jpg';
                      }}
                    />
                    <div className="low-stock-info">
                      <h5>{product.name}</h5>
                      <p>{product.category}</p>
                      <p>Current: {product.quantity} | Minimum: {product.minStock}</p>
                    </div>
                    <span className="stock-value">
                      R{(product.price * product.quantity).toFixed(2)}
                    </span>
                  </div>
                ))
              }
              {inventoryReport.lowStockItems === 0 && (
                <p className="empty-message">No low stock items</p>
              )}
            </div>
          </div>

          {/* Full Inventory List */}
          <div className="report-section">
            <h4>Complete Inventory</h4>
            <div className="inventory-table-container">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Min Stock</th>
                    <th>Price</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => {
                    const isLowStock = product.quantity <= product.minStock;
                    const isOutOfStock = product.quantity === 0;
                    const status = isOutOfStock ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'OK';
                    
                    return (
                      <tr key={product.id} className={isOutOfStock ? 'out-of-stock' : isLowStock ? 'low-stock' : ''}>
                        <td>
                          <div className="product-cell">
                            <img 
                              src={product.image || '/images/default-food.jpg'} 
                              alt={product.name}
                              className="product-thumbnail"
                              onError={(e) => {
                                e.target.src = '/images/default-food.jpg';
                              }}
                            />
                            <span>{product.name}</span>
                          </div>
                        </td>
                        <td>{product.category}</td>
                        <td>{product.quantity}</td>
                        <td>{product.minStock}</td>
                        <td>R{product.price.toFixed(2)}</td>
                        <td>R{(product.price * product.quantity).toFixed(2)}</td>
                        <td>
                          <span className={`status-badge ${status.toLowerCase().replace(' ', '-')}`}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Data Management */}
      <div className="data-management">
        <h3>Data Management</h3>
        <div className="data-actions">
          <button onClick={exportData} className="btn btn-primary">
            Export Data
          </button>
          
          <label className="btn btn-secondary">
            Import Data
            <input
              type="file"
              accept=".json"
              onChange={handleFileImport}
              style={{ display: 'none' }}
            />
          </label>
          
          <button onClick={clearAllData} className="btn btn-danger">
            Clear All Data
          </button>
        </div>
        
        <div className="data-info">
          <p><strong>Total Products:</strong> {products.length}</p>
          <p><strong>Total Sales:</strong> {sales.length}</p>
          <p><strong>Data Size:</strong> {JSON.stringify(localStorage).length} bytes</p>
        </div>
      </div>
    </div>
  );
};

export default Reports;