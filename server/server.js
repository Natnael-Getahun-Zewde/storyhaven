// server/server.js - MINIMAL TEST VERSION
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
  user: "postgres",
  password: "postgres",
  host: "localhost",
  port: 5432,
  database: "storyhaven",
});

// Test route
app.get("/", (req, res) => {
  res.json({ message: "Server is working!" });
});

// Get stories
app.get("/api/stories", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM stories");
    res.json(result.rows);
  } catch (error) {
    console.log("Error:", error.message);
    res.json([]);
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
