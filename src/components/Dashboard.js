// components/Dashboard.js
import React, { useState } from 'react';
import './Dashboard.css';

const Dashboard = ({ products, sales, lowStockAlerts, setActiveTab, setSelectedProduct }) => {
  const [revenueCardOpen, setRevenueCardOpen] = useState(false);
  
  // Calculate statistics
  const totalProducts = products.length;
  const totalSales = sales.length;
  
  // Calculate total revenue - handle both old and new sales data structures
  const totalRevenue = sales.reduce((sum, sale) => {
    // Handle both old structure (sale.total) and new structure (sale.items)
    if (sale.total !== undefined) {
      return sum + sale.total;
    } else if (sale.items && Array.isArray(sale.items)) {
      return sum + sale.items.reduce((itemSum, item) => itemSum + (item.price * item.quantity), 0);
    }
    return sum;
  }, 0);
  
  const averageSaleValue = totalSales > 0 ? totalRevenue / totalSales : 0;
  
  // Calculate revenue by date ranges
  const today = new Date().toDateString();
  const todaySales = sales.filter(sale => {
    const saleDate = new Date(sale.date || sale.timestamp).toDateString();
    return saleDate === today;
  });
  
  const todayRevenue = todaySales.reduce((sum, sale) => {
    if (sale.total !== undefined) {
      return sum + sale.total;
    } else if (sale.items && Array.isArray(sale.items)) {
      return sum + sale.items.reduce((itemSum, item) => itemSum + (item.price * item.quantity), 0);
    }
    return sum;
  }, 0);
  
  // Calculate this week's sales
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const weekSales = sales.filter(sale => {
    const saleDate = new Date(sale.date || sale.timestamp);
    return saleDate >= oneWeekAgo;
  });
  
  const weekRevenue = weekSales.reduce((sum, sale) => {
    if (sale.total !== undefined) {
      return sum + sale.total;
    } else if (sale.items && Array.isArray(sale.items)) {
      return sum + sale.items.reduce((itemSum, item) => itemSum + (item.price * item.quantity), 0);
    }
    return sum;
  }, 0);
  
  // Calculate this month's sales
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
  const monthSales = sales.filter(sale => {
    const saleDate = new Date(sale.date || sale.timestamp);
    return saleDate >= oneMonthAgo;
  });
  
  const monthRevenue = monthSales.reduce((sum, sale) => {
    if (sale.total !== undefined) {
      return sum + sale.total;
    } else if (sale.items && Array.isArray(sale.items)) {
      return sum + sale.items.reduce((itemSum, item) => itemSum + (item.price * item.quantity), 0);
    }
    return sum;
  }, 0);
  
  // Get top selling products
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
            product: products.find(p => p.id === item.productId)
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
          product: products.find(p => p.id === sale.productId)
        };
      }
      productSales[sale.productId].quantity += sale.quantity;
      productSales[sale.productId].revenue += sale.total;
    }
  });
  
  const topSellingProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 8); // Get top 8 products

  // Handle low stock alert click - redirect to inventory
  const handleLowStockAlertClick = () => {
    setActiveTab('inventory');
  };

  return (
    <div className="dashboard">
      <h2>Dashboard Overview</h2>
      
      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Products</h3>
          <p className="metric-value">{totalProducts}</p>
        </div>
        <div className="metric-card">
          <h3>Total Sales</h3>
          <p className="metric-value">{totalSales}</p>
        </div>
        <div className="metric-card">
          <h3>Total Revenue</h3>
          <p className="metric-value">R{totalRevenue.toFixed(2)}</p>
        </div>
        <div className="metric-card">
          <h3>Average Sale Value</h3>
          <p className="metric-value">R{averageSaleValue.toFixed(2)}</p>
        </div>
        
        {/* Revenue by Date Card - Collapsible with Low Stock Alert */}
        <div className={`metric-card revenue-card ${revenueCardOpen ? 'open' : ''}`}>
          {/* Low Stock Alert Badge */}
          {lowStockAlerts.length > 0 && (
            <div 
              className="low-stock-alert-badge"
              onClick={handleLowStockAlertClick}
              title={`${lowStockAlerts.length} low stock items. Click to view inventory.`}
            >
              <span className="alert-icon">🔔</span>
              <span className="alert-count">{lowStockAlerts.length}</span>
            </div>
          )}
          
          <div 
            className="revenue-card-header"
            onClick={() => setRevenueCardOpen(!revenueCardOpen)}
          >
            <h3>Revenue by Date</h3>
            <span className="toggle-icon">
              {revenueCardOpen ? '−' : '+'}
            </span>
          </div>
          
          {revenueCardOpen && (
            <div className="revenue-card-content">
              <div className="revenue-item">
                <span className="revenue-label">Today:</span>
                <span className="revenue-value">R{todayRevenue.toFixed(2)}</span>
              </div>
              <div className="revenue-item">
                <span className="revenue-label">This Week:</span>
                <span className="revenue-value">R{weekRevenue.toFixed(2)}</span>
              </div>
              <div className="revenue-item">
                <span className="revenue-label">This Month:</span>
                <span className="revenue-value">R{monthRevenue.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top Selling Products - 2 rows × 4 columns */}
      <div className="dashboard-section">
        <h3>Top Selling Products</h3>
        {topSellingProducts.length === 0 ? (
          <p className="empty-message">No sales data available</p>
        ) : (
          <div className="top-products-grid">
            {topSellingProducts.map((item, index) => (
              <div 
                key={index} 
                className="top-product-item"
              >
                <img 
                  src={item.product?.image || '/images/default-food.jpg'} 
                  alt={item.product?.name}
                  className="top-product-image"
                  onError={(e) => {
                    e.target.src = '/images/default-food.jpg';
                  }}
                />
                <span className="rank-badge">#{index + 1}</span>
                <div className="top-product-info">
                  <h4>{item.product?.name || 'Unknown Product'}</h4>
                  <div className="product-stats">
                    <span className="sold">{item.quantity} sold</span>
                    <span className="revenue">R{item.revenue.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;