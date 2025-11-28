// ===== BACKEND: server.js =====
const express = require("express");
const cors = require("cors");
const sql = require("mssql");

const app = express();

// Middleware
app.use(cors()); // allow frontend on another port
app.use(express.json()); // parse JSON body

// --- DB CONFIG (Azure SQL or SQL Server) ---
// REPLACE THESE VALUES WITH YOUR ACTUAL CONFIG
const dbConfig = {
  user: "sqladmin_t5", // your SQL login
  password: "T5@Azure2025!",
  server: "sql-ecom-server-t5-shashi-9505.database.windows.net",
 // or local server
  database: "userdb",
  options: {
    encrypt: true, // true for Azure
    trustServerCertificate: false,
  },
};

// Connect once and reuse pool
const poolPromise = sql
  .connect(dbConfig)
  .then((pool) => {
    console.log("✅ Connected to SQL Database");
    return pool;
  })
  .catch((err) => {
    console.error("❌ DB Connection Failed:", err.message);
  });

// Simple health route
app.get("/", (req, res) => {
  res.json({
    message: "User Management API is running",
  });
});

// GET all users
app.get("/api/users", async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query("SELECT * FROM users ORDER BY id DESC");
    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/users error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET single user by ID
app.get("/api/users/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("id", sql.Int, id)
      .query("SELECT * FROM users WHERE id = @id");

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("GET /api/users/:id error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// CREATE user
app.post("/api/users", async (req, res) => {
  const { name, email, age } = req.body;

  if (!name || !email || typeof age !== "number") {
    return res.status(400).json({
      error: "Invalid input. 'name', 'email', and numeric 'age' are required.",
    });
  }

  try {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("name", sql.NVarChar(100), name)
      .input("email", sql.NVarChar(150), email)
      .input("age", sql.Int, age)
      .query(
        "INSERT INTO users (name, email, age) VALUES (@name, @email, @age); SELECT SCOPE_IDENTITY() AS id;"
      );

    const newId = result.recordset[0].id;

    res.status(201).json({
      message: "User created successfully",
      user: { id: newId, name, email, age },
    });
  } catch (err) {
    console.error("POST /api/users error:", err);
    if (err.message.includes("UNIQUE") || err.message.includes("duplicate")) {
      return res.status(400).json({ error: "Email already exists" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

// UPDATE user
app.put("/api/users/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { name, email, age } = req.body;

  if (!name || !email || typeof age !== "number") {
    return res.status(400).json({
      error: "Invalid input. 'name', 'email', and numeric 'age' are required.",
    });
  }

  try {
    const pool = await poolPromise;

    const result = await pool
      .request()
      .input("id", sql.Int, id)
      .input("name", sql.NVarChar(100), name)
      .input("email", sql.NVarChar(150), email)
      .input("age", sql.Int, age)
      .query(
        "UPDATE users SET name=@name, email=@email, age=@age WHERE id=@id"
      );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: "User updated successfully",
      user: { id, name, email, age },
    });
  } catch (err) {
    console.error("PUT /api/users/:id error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE user
app.delete("/api/users/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("id", sql.Int, id)
      .query("DELETE FROM users WHERE id=@id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("DELETE /api/users/:id error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});