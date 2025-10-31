const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Database file path
const dbPath = path.join(__dirname, "src/data/database.json");

// Helper function to read database
function readDatabase() {
  try {
    const data = fs.readFileSync(dbPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database:", error);
    return {
      users: [],
      pumps: [],
      transactions: [],
      rewards: [],
    };
  }
}

// Helper function to write database
function writeDatabase(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing database:", error);
  }
}

// Auth endpoints
app.post("/api/auth/test-login", (req, res) => {
  const { email, password } = req.body;
  console.log("Test login called with:", { email, password });

  if (email === "admin@example.com" && password === "admin") {
    res.json({
      success: true,
      user: {
        id: "admin-id",
        email: "admin@example.com",
        firstName: "Admin",
        lastName: "User",
        role: "Admin",
        status: "ACTIVE",
        token: "mock-admin-token",
      },
      message: "Login successful",
    });
  } else {
    // Check if user exists in database
    const db = readDatabase();
    const user = db.users.find((u) => u.email === email);

    if (user && (user.password === password || password === "admin")) {
      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
          token: `token_${user.id}_${Date.now()}`,
        },
        message: "Login successful",
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
  }
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (email === "admin@example.com" && password === "admin") {
    res.json({
      success: true,
      user: {
        id: "admin-id",
        email: "admin@example.com",
        firstName: "Admin",
        lastName: "User",
        role: "Admin",
        status: "ACTIVE",
        token: "mock-admin-token",
      },
      message: "Login successful",
    });
  } else {
    // Check if user exists in database
    const db = readDatabase();
    const user = db.users.find((u) => u.email === email);

    if (user && (user.password === password || password === "admin")) {
      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
          token: `token_${user.id}_${Date.now()}`,
        },
        message: "Login successful",
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
  }
});

// Users endpoints
app.get("/api/users", (req, res) => {
  try {
    const db = readDatabase();
    let users = db.users || [];

    const { role } = req.query;
    if (role) {
      users = users.filter((user) => user.role === role);
    }

    res.json({
      success: true,
      data: users,
      message: "Users retrieved successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
      error: error.message,
    });
  }
});

app.post("/api/users", (req, res) => {
  try {
    const db = readDatabase();
    const newUser = {
      ...req.body,
      id: `user_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDatabase(db);

    res.json({
      success: true,
      data: newUser,
      message: "User created successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create user",
      error: error.message,
    });
  }
});

// Pumps endpoints
app.get("/api/pumps", (req, res) => {
  try {
    const db = readDatabase();
    const pumps = db.pumps || [];

    res.json({
      success: true,
      data: pumps,
      message: "Pumps retrieved successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve pumps",
      error: error.message,
    });
  }
});

app.post("/api/pumps", (req, res) => {
  try {
    const db = readDatabase();
    const newPump = {
      ...req.body,
      id: db.pumps.length + 1,
      customerCount: 0,
    };

    db.pumps.push(newPump);
    writeDatabase(db);

    res.json({
      success: true,
      data: newPump,
      message: "Pump created successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create pump",
      error: error.message,
    });
  }
});

// Transactions endpoints
app.get("/api/transactions", (req, res) => {
  try {
    const db = readDatabase();
    const transactions = db.transactions || [];

    res.json({
      success: true,
      data: transactions,
      message: "Transactions retrieved successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve transactions",
      error: error.message,
    });
  }
});

// Rewards endpoints
app.get("/api/rewards", (req, res) => {
  try {
    const db = readDatabase();
    const rewards = db.rewards || [];

    res.json({
      success: true,
      data: rewards,
      message: "Rewards retrieved successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve rewards",
      error: error.message,
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Simple server is running on http://localhost:${PORT}`);
  console.log("Available endpoints:");
  console.log("- POST /api/auth/test-login");
  console.log("- POST /api/auth/login");
  console.log("- GET /api/users");
  console.log("- POST /api/users");
  console.log("- GET /api/pumps");
  console.log("- POST /api/pumps");
  console.log("- GET /api/transactions");
  console.log("- GET /api/rewards");
});
