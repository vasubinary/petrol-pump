const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// JWT Secret
const JWT_SECRET = 'your-secret-key';

// File persistence
const DB_FILE = path.join(__dirname, 'database.json');

// Load database from file
let database;
try {
  if (fs.existsSync(DB_FILE)) {
    database = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    // Convert date strings back to Date objects
    Object.keys(database).forEach(key => {
      if (Array.isArray(database[key])) {
        database[key].forEach(item => {
          Object.keys(item).forEach(prop => {
            if (typeof item[prop] === 'string' && item[prop].match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)) {
              item[prop] = new Date(item[prop]);
            }
          });
        });
      }
    });
    console.log('✅ Database loaded from file');
  } else {
    throw new Error('Database file not found');
  }
} catch (error) {
  console.log('⚠️ Loading default database...');
  database = {
    users: [],
    customers: [],
    pumps: [],
    transactions: [],
    gifts: [],
    rewards: [],
    giftRedemptions: []
  };
}

// Save database to file
const saveDatabase = () => {
  try {
    // Convert Date objects to strings for JSON serialization
    const dbToSave = JSON.parse(JSON.stringify(database, (key, value) => {
      if (value instanceof Date) {
        return value.toISOString();
      }
      return value;
    }));
    
    fs.writeFileSync(DB_FILE, JSON.stringify(dbToSave, null, 2));
    console.log('💾 Database saved to file');
  } catch (error) {
    console.error('❌ Error saving database:', error);
  }
};

// Role-based permissions
const PERMISSIONS = {
  Admin: ['all'],
  Supervisor: ['gifts', 'users', 'customers', 'reports', 'transactions'],
  Employee: ['transactions', 'rewards'],
  Customer: ['rewards']
};

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Permission check middleware
const checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userRole = req.user.role;
    const userPermissions = PERMISSIONS[userRole] || [];

    if (userPermissions.includes('all') || userPermissions.includes(requiredPermission)) {
      next();
    } else {
      res.status(403).json({ message: 'Insufficient permissions' });
    }
  };
};

// Helper function to get related data
const getRelatedData = (data, relations) => {
  return data.map(item => {
    const related = {};
    relations.forEach(relation => {
      if (relation === 'customer') {
        related.customer = database.customers.find(c => c.id === item.customerId);
      }
      if (relation === 'pump') {
        related.pump = database.pumps.find(p => p.id === item.pumpId);
      }
      if (relation === 'gift') {
        related.gift = database.gifts.find(g => g.id === item.giftId);
      }
    });
    return { ...item, ...related };
  });
};

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: {
      users: database.users.length,
      customers: database.customers.length,
      pumps: database.pumps.length,
      transactions: database.transactions.length,
      gifts: database.gifts.length,
      rewards: database.rewards.length,
      giftRedemptions: database.giftRedemptions.length
    }
  });
});

// Authentication endpoints
app.post('/api/auth/test-login', (req, res) => {
  const { email, password } = req.body;
  
  // Find user in database
  const user = database.users.find(u => u.email === email && u.password === password);
  
  if (user) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
    
    return res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status
      },
      access_token: token,
    });
  }
  
  return res.status(401).json({ message: 'Invalid credentials' });
});

// Profile endpoint for token verification
app.get('/api/auth/profile', authenticateToken, (req, res) => {
  const user = database.users.find(u => u.id === req.user.sub);
  if (user) {
    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// Users API
app.get('/api/users', authenticateToken, checkPermission('users'), (req, res) => {
  let filteredUsers = database.users;
  
  if (req.user.role === 'Supervisor') {
    filteredUsers = database.users.filter(user => 
      user.role === 'Employee' || user.role === 'Customer'
    );
  }
  
  res.json({
    success: true,
    data: filteredUsers,
    total: filteredUsers.length
  });
});

app.post('/api/users', authenticateToken, checkPermission('users'), (req, res) => {
  const newUser = {
    id: (database.users.length + 1).toString(),
    ...req.body,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  database.users.push(newUser);
  saveDatabase();
  res.json({ success: true, data: newUser });
});

app.put('/api/users/:id', authenticateToken, checkPermission('users'), (req, res) => {
  const index = database.users.findIndex(u => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  
  database.users[index] = {
    ...database.users[index],
    ...req.body,
    updatedAt: new Date()
  };
  saveDatabase();
  res.json({ success: true, data: database.users[index] });
});

app.delete('/api/users/:id', authenticateToken, checkPermission('users'), (req, res) => {
  const index = database.users.findIndex(u => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  
  database.users.splice(index, 1);
  saveDatabase();
  res.json({ success: true, message: 'User deleted' });
});

// Public endpoints for testing
app.get('/api/customers/public', (req, res) => {
  res.json({
    success: true,
    data: database.customers,
    total: database.customers.length
  });
});

app.get('/api/gifts/public', (req, res) => {
  res.json({
    success: true,
    data: database.gifts,
    total: database.gifts.length
  });
});

app.get('/api/users/public', (req, res) => {
  res.json({
    success: true,
    data: database.users,
    total: database.users.length
  });
});

// Customers API
app.get('/api/customers', (req, res) => {
  res.json({
    success: true,
    data: database.customers,
    total: database.customers.length
  });
});

app.get('/api/customers/location/:location', (req, res) => {
  const { location } = req.params;
  const customers = database.customers.filter(c => c.location === location);
  res.json({
    success: true,
    data: customers,
    total: customers.length
  });
});

app.post('/api/customers', (req, res) => {
  const newCustomer = {
    id: (database.customers.length + 1).toString(),
    ...req.body,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  database.customers.push(newCustomer);
  saveDatabase();
  res.json({ success: true, data: newCustomer });
});

app.put('/api/customers/:id', (req, res) => {
  const index = database.customers.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    database.customers[index] = {
      ...database.customers[index],
      ...req.body,
      updatedAt: new Date()
    };
    saveDatabase();
    res.json({ success: true, data: database.customers[index] });
  } else {
    res.status(404).json({ success: false, message: 'Customer not found' });
  }
});

// Gifts API
app.get('/api/gifts', (req, res) => {
  res.json({
    success: true,
    data: database.gifts,
    total: database.gifts.length
  });
});

app.post('/api/gifts', (req, res) => {
  const newGift = {
    id: (database.gifts.length + 1).toString(),
    ...req.body,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  database.gifts.push(newGift);
  saveDatabase();
  res.json({ success: true, data: newGift });
});

app.put('/api/gifts/:id', (req, res) => {
  const index = database.gifts.findIndex(g => g.id === req.params.id);
  if (index !== -1) {
    database.gifts[index] = {
      ...database.gifts[index],
      ...req.body,
      updatedAt: new Date()
    };
    saveDatabase();
    res.json({ success: true, data: database.gifts[index] });
  } else {
    res.status(404).json({ success: false, message: 'Gift not found' });
  }
});

// Gift Redemptions API
app.get('/api/gift-redemptions', (req, res) => {
  const redemptionsWithRelations = getRelatedData(database.giftRedemptions, ['customer', 'gift']);
  res.json({
    success: true,
    data: redemptionsWithRelations,
    total: database.giftRedemptions.length
  });
});

app.get('/api/gift-redemptions/public', (req, res) => {
  const redemptionsWithRelations = getRelatedData(database.giftRedemptions, ['customer', 'gift']);
  res.json({
    success: true,
    data: redemptionsWithRelations,
    total: database.giftRedemptions.length
  });
});

app.post('/api/gift-redemptions', (req, res) => {
  const newRedemption = {
    id: (database.giftRedemptions.length + 1).toString(),
    ...req.body,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  database.giftRedemptions.push(newRedemption);
  saveDatabase();
  res.json({ success: true, data: newRedemption });
});

app.post('/api/gift-redemptions/public', (req, res) => {
  const newRedemption = {
    id: (database.giftRedemptions.length + 1).toString(),
    ...req.body,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  database.giftRedemptions.push(newRedemption);
  saveDatabase();
  res.json({ success: true, data: newRedemption });
});

// Dashboard Stats API
app.get('/api/dashboard/stats', (req, res) => {
  const totalRevenue = database.transactions.reduce((sum, t) => sum + (t.totalAmount || 0), 0);
  const totalTransactions = database.transactions.length;
  const activePumps = database.pumps.filter(p => p.status === 'active').length;
  const totalCustomers = database.customers.length;
  const totalGifts = database.gifts.length;
  const totalRewards = database.rewards.length;
  const totalRedemptions = database.giftRedemptions.length;
  
  res.json({
    success: true,
    data: {
      totalRevenue,
      totalTransactions,
      activePumps,
      totalCustomers,
      totalGifts,
      totalRewards,
      totalRedemptions
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Hierarchical Backend Server running on http://localhost:${PORT}`);
  console.log(`📋 Test login endpoint: http://localhost:${PORT}/api/auth/test-login`);
  console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📊 Dashboard stats: http://localhost:${PORT}/api/dashboard/stats`);
  console.log(`📈 Hierarchical Database Status:`);
  console.log(`   - Users: ${database.users.length}`);
  console.log(`   - Customers: ${database.customers.length}`);
  console.log(`   - Pumps: ${database.pumps.length}`);
  console.log(`   - Transactions: ${database.transactions.length}`);
  console.log(`   - Gifts: ${database.gifts.length}`);
  console.log(`   - Rewards: ${database.rewards.length}`);
  console.log(`   - Gift Redemptions: ${database.giftRedemptions.length}`);
  console.log(`🔗 API Endpoints:`);
  console.log(`   - Pumps: http://localhost:${PORT}/api/pumps`);
  console.log(`   - Customers: http://localhost:${PORT}/api/customers`);
  console.log(`   - Transactions: http://localhost:${PORT}/api/transactions`);
  console.log(`   - Gifts: http://localhost:${PORT}/api/gifts`);
  console.log(`   - Rewards: http://localhost:${PORT}/api/rewards`);
  console.log(`   - Gift Redemptions: http://localhost:${PORT}/api/gift-redemptions`);
});
