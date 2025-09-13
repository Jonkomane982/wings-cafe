// services/dataService.js

// Database version for migration handling
const DB_VERSION = 'inventory_db_v3';

// Initialize the database with sample data if it doesn't exist
const initializeDatabase = () => {
  // Check if we need to migrate from old version
  const oldData = localStorage.getItem('inventory_db');
  if (oldData) {
    try {
      const parsedData = JSON.parse(oldData);
      localStorage.setItem(DB_VERSION, JSON.stringify(parsedData));
      localStorage.removeItem('inventory_db');
      console.log('Migrated data from old version');
      return;
    } catch (error) {
      console.error('Error migrating old data:', error);
    }
  }

  // Check if we need to migrate from v2 to v3
  const v2Data = localStorage.getItem('inventory_db_v2');
  if (v2Data) {
    try {
      const parsedData = JSON.parse(v2Data);
      localStorage.setItem(DB_VERSION, JSON.stringify(parsedData));
      localStorage.removeItem('inventory_db_v2');
      console.log('Migrated data from v2 to v3');
      return;
    } catch (error) {
      console.error('Error migrating from v2:', error);
    }
  }

  if (!localStorage.getItem(DB_VERSION)) {
    const initialData = {
      products: [
        // Fast Food
        {
          id: 1,
          name: "Chicken and Chips",
          description: "Crispy fried chicken pieces served with golden potato chips and tomato sauce",
          category: "Fast Food",
          price: 85,
          quantity: 20,
          minStock: 5,
          image: "./images/chicken-and-chips.jpeg"
        },
        {
          id: 2,
          name: "Boerewors Roll",
          description: "Traditional South African sausage grilled to perfection, served in a fresh roll with onions",
          category: "Fast Food",
          price: 45,
          quantity: 15,
          minStock: 5,
          image: "/images/boerewors-roll.avif"
        },
        {
          id: 3,
          name: "Fish and Chips",
          description: "Beer-battered fish fillet with crispy chips, served with tartar sauce and lemon",
          category: "Fast Food",
          price: 75,
          quantity: 12,
          minStock: 4,
          image: "/images/fish-chips.jpg"
        },
        {
          id: 4,
          name: "Beef Burger",
          description: "Juicy beef patty with lettuce, tomato, onion, and cheese in a toasted bun",
          category: "Fast Food",
          price: 65,
          quantity: 18,
          minStock: 6,
          image: "/images/beef-burger.jpg"
        },
        {
          id: 5,
          name: "Chicken Burger",
          description: "Grilled chicken breast with mayo, lettuce, and tomato in a soft burger bun",
          category: "Fast Food",
          price: 60,
          quantity: 16,
          minStock: 5,
          image: "/images/chicken-burger.jpg"
        },
        {
          id: 6,
          name: "Hot Dog",
          description: "Grilled frankfurter in a soft roll with mustard, ketchup, and fried onions",
          category: "Fast Food",
          price: 35,
          quantity: 25,
          minStock: 8,
          image: "/images/hot-dog.jpg"
        },

        // Main Meal
        {
          id: 7,
          name: "Papa with Morogo and Meat",
          description: "Traditional maize meal porridge served with wild spinach and tender beef stew",
          category: "Main Meal",
          price: 95,
          quantity: 15,
          minStock: 5,
          image: "/images/papa-morogo-meat.jpg"
        },
        {
          id: 8,
          name: "Samp and Beans with Chicken",
          description: "Hearty corn kernels and beans slow-cooked with herbs, served with grilled chicken",
          category: "Main Meal",
          price: 110,
          quantity: 12,
          minStock: 4,
          image: "/images/samp-beans-chicken.jpg"
        },
        {
          id: 9,
          name: "Traditional Beef Stew with Papa",
          description: "Slow-cooked beef in rich gravy with vegetables, served with creamy maize porridge",
          category: "Main Meal",
          price: 120,
          quantity: 10,
          minStock: 4,
          image: "/images/beef-stew-papa.jpg"
        },
        {
          id: 10,
          name: "Grilled Chicken with Rice",
          description: "Marinated chicken breast grilled over open flame, served with seasoned rice and vegetables",
          category: "Main Meal",
          price: 115,
          quantity: 14,
          minStock: 5,
          image: "/images/grilled-chicken-rice.jpg"
        },
        {
          id: 11,
          name: "Lamb Curry with Rice",
          description: "Tender lamb pieces in aromatic curry sauce with spices, served with basmati rice",
          category: "Main Meal",
          price: 130,
          quantity: 8,
          minStock: 3,
          image: "/images/lamb-curry-rice.jpg"
        },
        {
          id: 12,
          name: "Pork Chops with Vegetables",
          description: "Grilled pork chops seasoned with herbs, served with roasted seasonal vegetables",
          category: "Main Meal",
          price: 105,
          quantity: 10,
          minStock: 4,
          image: "/images/pork-chops-vegetables.jpg"
        },

        // Desserts
        {
          id: 13,
          name: "Milk Tart Slice",
          description: "Creamy custard tart with cinnamon dusting, a beloved South African dessert",
          category: "Desserts",
          price: 25,
          quantity: 20,
          minStock: 6,
          image: "/images/milk-tart.jpg"
        },
        {
          id: 14,
          name: "Koeksisters (2 pieces)",
          description: "Traditional braided pastry soaked in syrup, crispy outside and syrupy inside",
          category: "Desserts",
          price: 20,
          quantity: 25,
          minStock: 8,
          image: "/images/koeksisters.jpg"
        },
        {
          id: 15,
          name: "Ice Cream Scoop",
          description: "Creamy vanilla, chocolate, or strawberry ice cream served in a bowl",
          category: "Desserts",
          price: 15,
          quantity: 40,
          minStock: 10,
          image: "/images/ice-cream.jpg"
        },
        {
          id: 16,
          name: "Chocolate Cake Slice",
          description: "Rich, moist chocolate cake with chocolate ganache frosting",
          category: "Desserts",
          price: 30,
          quantity: 15,
          minStock: 5,
          image: "/images/chocolate-cake.jpg"
        },
        {
          id: 17,
          name: "Apple Crumble",
          description: "Warm baked apples topped with buttery crumb topping, served with custard",
          category: "Desserts",
          price: 35,
          quantity: 12,
          minStock: 4,
          image: "/images/apple-crumble.jpg"
        },
        {
          id: 18,
          name: "Custard and Jelly",
          description: "Smooth vanilla custard layered with colorful fruit jelly",
          category: "Desserts",
          price: 18,
          quantity: 22,
          minStock: 7,
          image: "/images/custard-jelly.jpg"
        },

        // Snacks
        {
          id: 19,
          name: "Vetkoek with Mince",
          description: "Traditional fried dough bread filled with spiced ground beef mince",
          category: "Snacks",
          price: 40,
          quantity: 18,
          minStock: 6,
          image: "/images/vetkoek-mince.jpg"
        },
        {
          id: 20,
          name: "Biltong (100g)",
          description: "Air-dried spiced meat, a popular protein-rich snack",
          category: "Snacks",
          price: 55,
          quantity: 15,
          minStock: 5,
          image: "images/biltong.avif"
        },
        {
          id: 21,
          name: "Meat Pie",
          description: "Flaky pastry filled with seasoned minced meat and gravy",
          category: "Snacks",
          price: 30,
          quantity: 20,
          minStock: 6,
          image: "/images/meat-pie.jpg"
        },
        {
          id: 22,
          name: "Scones with Jam",
          description: "Fresh-baked scones served warm with butter and strawberry jam",
          category: "Snacks",
          price: 22,
          quantity: 25,
          minStock: 8,
          image: "/images/scones-jam.jpg"
        },
        {
          id: 23,
          name: "Rusks (4 pieces)",
          description: "Hard-baked biscuits perfect for dunking in tea or coffee",
          category: "Snacks",
          price: 18,
          quantity: 30,
          minStock: 10,
          image: "/images/rusks.jpg"
        },
        {
          id: 24,
          name: "Samosas (2 pieces)",
          description: "Crispy triangular pastries filled with spiced vegetables or meat",
          category: "Snacks",
          price: 25,
          quantity: 22,
          minStock: 7,
          image: "/images/samosas.jpg"
        },

        // Side Dish
        {
          id: 25,
          name: "Papa Portion",
          description: "Creamy maize meal porridge, the perfect accompaniment to any meal",
          category: "Side Dish",
          price: 15,
          quantity: 35,
          minStock: 10,
          image: "/images/papa.jpg"
        },
        {
          id: 26,
          name: "Rice Portion",
          description: "Fluffy steamed white rice, lightly seasoned",
          category: "Side Dish",
          price: 12,
          quantity: 40,
          minStock: 12,
          image: "/images/rice.jpg"
        },
        {
          id: 27,
          name: "Chips Portion",
          description: "Golden crispy potato chips seasoned with salt",
          category: "Side Dish",
          price: 20,
          quantity: 30,
          minStock: 10,
          image: "/images/chips.jpg"
        },
        {
          id: 28,
          name: "Morogo (Spinach)",
          description: "Traditional wild spinach sautéed with onions and tomatoes",
          category: "Side Dish",
          price: 18,
          quantity: 25,
          minStock: 8,
          image: "/images/morogo.jpg"
        },
        {
          id: 29,
          name: "Coleslaw",
          description: "Fresh cabbage and carrot salad with creamy mayonnaise dressing",
          category: "Side Dish",
          price: 15,
          quantity: 28,
          minStock: 9,
          image: "/images/coleslaw.jpg"
        },
        {
          id: 30,
          name: "Mixed Vegetables",
          description: "Seasonal vegetables steamed and lightly seasoned with herbs",
          category: "Side Dish",
          price: 22,
          quantity: 26,
          minStock: 8,
          image: "/images/mixed-vegetables.jpg"
        },

        // Beverages
        {
          id: 31,
          name: "Rooibos Tea",
          description: "Caffeine-free herbal tea with a naturally sweet, earthy flavor",
          category: "Beverages",
          price: 12,
          quantity: 50,
          minStock: 15,
          image: "/images/rooibos-tea.jpg"
        },
        {
          id: 32,
          name: "Coffee",
          description: "Freshly brewed coffee made from quality beans, served black or with milk",
          category: "Beverages",
          price: 18,
          quantity: 45,
          minStock: 12,
          image: "/images/coffee.jpg"
        },
        {
          id: 33,
          name: "Mageu",
          description: "Traditional fermented maize drink, slightly tangy and refreshing",
          category: "Beverages",
          price: 15,
          quantity: 40,
          minStock: 10,
          image: "/images/mageu.jpg"
        },
        {
          id: 34,
          name: "Fresh Orange Juice",
          description: "Freshly squeezed orange juice, no added sugar or preservatives",
          category: "Beverages",
          price: 20,
          quantity: 35,
          minStock: 10,
          image: "/images/orange-juice.jpg"
        },
        {
          id: 35,
          name: "Ginger Beer",
          description: "Homemade spiced ginger drink with a refreshing kick",
          category: "Beverages",
          price: 18,
          quantity: 38,
          minStock: 10,
          image: "/images/ginger-beer.jpg"
        },
        {
          id: 36,
          name: "Soft Drinks (Can)",
          description: "Assorted carbonated beverages including Coca-Cola, Fanta, and Sprite",
          category: "Beverages",
          price: 15,
          quantity: 60,
          minStock: 20,
          image: "/images/soft-drinks.jpg"
        }
      ],
      sales: [],
      nextProductId: 37,
      settings: {
        currency: 'R',
        lowStockNotification: true,
        autoBackup: false
      },
      version: '3.0',
      lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem(DB_VERSION, JSON.stringify(initialData));
    console.log('Database initialized with sample data');
  }
};

// Read data from localStorage with error handling
export const readData = () => {
  try {
    initializeDatabase();
    const data = localStorage.getItem(DB_VERSION);
    if (!data) {
      throw new Error('No data found in localStorage');
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading data:', error);
    // Try to recover by reinitializing
    localStorage.removeItem(DB_VERSION);
    initializeDatabase();
    return readData(); // Recursive call after reinitialization
  }
};

// Write data to localStorage with error handling
export const writeData = (data) => {
  try {
    // Add metadata
    const dataWithMeta = {
      ...data,
      lastUpdated: new Date().toISOString(),
      version: '3.0'
    };
    
    localStorage.setItem(DB_VERSION, JSON.stringify(dataWithMeta));
    return true;
  } catch (error) {
    console.error('Error writing data:', error);
    
    // Handle storage quota exceeded
    if (error.name === 'QuotaExceededError') {
      // Try to free up space by removing old backups
      clearOldBackups();
      
      // Try again
      try {
        localStorage.setItem(DB_VERSION, JSON.stringify(data));
        return true;
      } catch (retryError) {
        console.error('Failed after cleanup attempt:', retryError);
        alert('Storage is full. Please export your data and clear space.');
      }
    }
    
    return false;
  }
};

// Clear old backup data
const clearOldBackups = () => {
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('inventory_backup_')) {
      keysToRemove.push(key);
    }
  }
  
  // Remove oldest backups first
  keysToRemove.sort().slice(0, 5).forEach(key => {
    localStorage.removeItem(key);
  });
};

// Create a backup of current data
export const createBackup = () => {
  try {
    const data = readData();
    const backupKey = `inventory_backup_${new Date().toISOString()}`;
    localStorage.setItem(backupKey, JSON.stringify(data));
    return backupKey;
  } catch (error) {
    console.error('Error creating backup:', error);
    return null;
  }
};

// Restore from backup
export const restoreFromBackup = (backupKey) => {
  try {
    const backupData = localStorage.getItem(backupKey);
    if (!backupData) {
      throw new Error('Backup not found');
    }
    
    const parsedData = JSON.parse(backupData);
    localStorage.setItem(DB_VERSION, JSON.stringify(parsedData));
    return true;
  } catch (error) {
    console.error('Error restoring from backup:', error);
    return false;
  }
};

// Get all products with optional filtering
export const getProducts = (filters = {}) => {
  const data = readData();
  let products = data.products;
  
  // Apply filters
  if (filters.category) {
    products = products.filter(p => p.category === filters.category);
  }
  
  if (filters.lowStock) {
    products = products.filter(p => p.quantity <= p.minStock);
  }
  
  if (filters.search) {
    const searchTerm = filters.search.toLowerCase();
    products = products.filter(p => 
      p.name.toLowerCase().includes(searchTerm) || 
      p.description.toLowerCase().includes(searchTerm)
    );
  }
  
  return products;
};

// Get a product by ID with error handling
export const getProductById = (id) => {
  try {
    const data = readData();
    const product = data.products.find(product => product.id === id);
    
    if (!product) {
      throw new Error(`Product with ID ${id} not found`);
    }
    
    return product;
  } catch (error) {
    console.error('Error getting product:', error);
    return null;
  }
};

// Add a new product with validation
export const addProduct = (product) => {
  try {
    // Validate product data
    if (!product.name || !product.category || !product.price || !product.quantity) {
      throw new Error('Missing required product fields');
    }
    
    if (product.price <= 0 || product.quantity < 0) {
      throw new Error('Invalid price or quantity');
    }
    
    const data = readData();
    
    const newProduct = {
      id: data.nextProductId,
      minStock: product.minStock || 5,
      image: product.image || '/images/default-food.jpg',
      ...product
    };
    
    data.products.push(newProduct);
    data.nextProductId++;
    
    if (writeData(data)) {
      createBackup(); // Create backup after significant changes
      return newProduct;
    }
    
    return null;
  } catch (error) {
    console.error('Error adding product:', error);
    throw error; // Re-throw for UI handling
  }
};

// Update a product with validation
export const updateProduct = (id, updatedProduct) => {
  try {
    const data = readData();
    const index = data.products.findIndex(product => product.id === id);
    
    if (index === -1) {
      throw new Error(`Product with ID ${id} not found`);
    }
    
    // Validate updates
    if (updatedProduct.price !== undefined && updatedProduct.price <= 0) {
      throw new Error('Price must be greater than 0');
    }
    
    if (updatedProduct.quantity !== undefined && updatedProduct.quantity < 0) {
      throw new Error('Quantity cannot be negative');
    }
    
    data.products[index] = { 
      ...data.products[index], 
      ...updatedProduct,
      image: updatedProduct.image || data.products[index].image || '/images/default-food.jpg'
    };
    
    if (writeData(data)) {
      createBackup(); // Create backup after significant changes
      return data.products[index];
    }
    
    return null;
  } catch (error) {
    console.error('Error updating product:', error);
    throw error; // Re-throw for UI handling
  }
};

// Delete a product with confirmation and backup
export const deleteProduct = (id) => {
  try {
    const data = readData();
    const index = data.products.findIndex(product => product.id === id);
    
    if (index === -1) {
      throw new Error(`Product with ID ${id} not found`);
    }
    
    // Create backup before deletion
    createBackup();
    
    data.products.splice(index, 1);
    
    if (writeData(data)) {
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error; // Re-throw for UI handling
  }
};

// Get all sales with optional date filtering
export const getSales = (filters = {}) => {
  const data = readData();
  let sales = data.sales;
  
  // Apply date filters
  if (filters.startDate) {
    sales = sales.filter(sale => new Date(sale.date || sale.timestamp) >= new Date(filters.startDate));
  }
  
  if (filters.endDate) {
    const endDate = new Date(filters.endDate);
    endDate.setHours(23, 59, 59, 999); // Include entire end date
    sales = sales.filter(sale => new Date(sale.date || sale.timestamp) <= endDate);
  }
  
  if (filters.productId) {
    sales = sales.filter(sale => 
      sale.productId === filters.productId || 
      (sale.items && sale.items.some(item => item.productId === filters.productId))
    );
  }
  
  return sales;
};

// Add a new sale with inventory validation
export const addSale = (sale) => {
  try {
    // Validate sale data
    if (!sale.items || !Array.isArray(sale.items) || sale.items.length === 0) {
      throw new Error('Invalid sale data: items array is required');
    }
    
    const data = readData();
    
    // Update product quantities and validate stock
    for (const item of sale.items) {
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        throw new Error('Invalid item data: productId and quantity are required');
      }
      
      const productIndex = data.products.findIndex(p => p.id === item.productId);
      if (productIndex === -1) {
        throw new Error(`Product with ID ${item.productId} not found`);
      }
      
      const product = data.products[productIndex];
      
      // Check stock availability
      if (product.quantity < item.quantity) {
        throw new Error(`Not enough stock for ${product.name}. Only ${product.quantity} available.`);
      }
      
      // Update product quantity
      data.products[productIndex].quantity -= item.quantity;
      
      // Add product details to item
      item.name = product.name;
      item.price = product.price;
      item.image = product.image;
    }
    
    // Calculate total
    const subtotal = sale.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = sale.discount || 0;
    const discountAmount = subtotal * (discount / 100);
    const total = subtotal - discountAmount;
    
    // Add sale with complete information
    const saleWithDetails = {
      id: data.sales.length + 1,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString(),
      customerName: sale.customerName || 'Walk-in Customer',
      items: sale.items,
      subtotal: subtotal,
      discount: discount,
      discountAmount: discountAmount,
      total: total,
      paymentMethod: sale.paymentMethod || 'cash'
    };
    
    data.sales.push(saleWithDetails);
    
    if (writeData(data)) {
      createBackup(); // Create backup after significant changes
      return saleWithDetails;
    }
    
    return null;
  } catch (error) {
    console.error('Error adding sale:', error);
    throw error; // Re-throw for UI handling
  }
};

// Restock a product
export const restockProduct = (id, quantity) => {
  try {
    if (quantity <= 0) {
      throw new Error('Restock quantity must be greater than 0');
    }
    
    const data = readData();
    const index = data.products.findIndex(product => product.id === id);
    
    if (index === -1) {
      throw new Error(`Product with ID ${id} not found`);
    }
    
    data.products[index].quantity += quantity;
    
    if (writeData(data)) {
      createBackup(); // Create backup after significant changes
      return data.products[index];
    }
    
    return null;
  } catch (error) {
    console.error('Error restocking product:', error);
    throw error; // Re-throw for UI handling
  }
};

// Upload product image and convert to base64 - supports all image types including WEBP
export const uploadProductImage = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file provided'));
      return;
    }
    
    // Check if file is an image (support all image types)
    if (!file.type.match('image.*')) {
      reject(new Error('File is not an image'));
      return;
    }
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
      // Create an image element to handle resizing
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;
        
        let width = img.width;
        let height = img.height;
        
        // Calculate new dimensions while maintaining aspect ratio
        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        
        // Preserve transparency for PNG and WEBP
        if (file.type === 'image/png' || file.type === 'image/webp') {
          ctx.clearRect(0, 0, width, height);
        }
        
        ctx.drawImage(img, 0, 0, width, height);
        
        // Determine output format based on original type
        let outputFormat = 'image/jpeg';
        let quality = 0.7;
        
        // Preserve original format for transparent images
        if (file.type === 'image/png' || file.type === 'image/webp') {
          outputFormat = file.type;
          quality = 0.8; // Higher quality for transparent images
        }
        
        try {
          // Convert to base64 while preserving format
          const base64Image = canvas.toDataURL(outputFormat, quality);
          resolve(base64Image);
        } catch (error) {
          // Fallback to original image if canvas conversion fails
          resolve(e.target.result);
        }
      };
      
      img.onerror = () => {
        // Fallback to original image if loading fails
        resolve(e.target.result);
      };
      
      img.src = e.target.result;
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsDataURL(file);
  });
};

// Get sales statistics
export const getSalesStats = (period = 'month') => {
  const sales = getSales();
  const now = new Date();
  let startDate;
  
  switch (period) {
    case 'day':
      startDate = new Date(now.setHours(0, 0, 0, 0));
      break;
    case 'week':
      startDate = new Date(now.setDate(now.getDate() - 7));
      break;
    case 'month':
      startDate = new Date(now.setMonth(now.getMonth() - 1));
      break;
    case 'year':
      startDate = new Date(now.setFullYear(now.getFullYear() - 1));
      break;
    default:
      startDate = new Date(0); // All time
  }
  
  const filteredSales = sales.filter(sale => new Date(sale.date || sale.timestamp) >= startDate);
  
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalItems = filteredSales.reduce((sum, sale) => {
    if (sale.items && Array.isArray(sale.items)) {
      return sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
    } else {
      return sum + (sale.quantity || 0);
    }
  }, 0);
  
  const averageSale = totalItems > 0 ? totalRevenue / totalItems : 0;
  
  // Sales by category
  const salesByCategory = {};
  const products = getProducts();
  
  filteredSales.forEach(sale => {
    if (sale.items && Array.isArray(sale.items)) {
      // New structure with items array
      sale.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          if (!salesByCategory[product.category]) {
            salesByCategory[product.category] = 0;
          }
          salesByCategory[product.category] += item.price * item.quantity;
        }
      });
    } else if (sale.productId) {
      // Old structure with individual product
      const product = products.find(p => p.id === sale.productId);
      if (product) {
        if (!salesByCategory[product.category]) {
          salesByCategory[product.category] = 0;
        }
        salesByCategory[product.category] += sale.total;
      }
    }
  });
  
  return {
    totalRevenue,
    totalItems,
    averageSale,
    salesByCategory,
    transactionCount: filteredSales.length
  };
};

// Export all data
export const exportData = () => {
  const data = readData();
  const dataStr = JSON.stringify(data, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
  
  const exportFileDefaultName = `inventory_export_${new Date().toISOString().split('T')[0]}.json`;
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
  
  return exportFileDefaultName;
};

// Import data from file
export const importData = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        
        // Validate imported data structure
        if (!importedData.products || !Array.isArray(importedData.products)) {
          throw new Error('Invalid data format: products array missing');
        }
        
        // Create backup before import
        createBackup();
        
        // Write imported data
        localStorage.setItem(DB_VERSION, JSON.stringify(importedData));
        
        resolve(importedData);
      } catch (error) {
        console.error('Error importing data:', error);
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
};

// Get database information
export const getDatabaseInfo = () => {
  const data = readData();
  
  return {
    productCount: data.products.length,
    saleCount: data.sales.length,
    lastUpdated: data.lastUpdated,
    version: data.version,
    storageStats: {
      productsSize: new Blob([JSON.stringify(data.products)]).size,
      salesSize: new Blob([JSON.stringify(data.sales)]).size,
      totalSize: new Blob([JSON.stringify(data)]).size
    }
  };
};

// Initialize database when this module is loaded
initializeDatabase();