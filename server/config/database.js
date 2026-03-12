// server/config/database.js
const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  password: "postgres",
  host: "localhost",
  port: 5432,
  database: "storyhaven",
});

pool.on("connect", () => {
  console.log("✅ Database pool connected");
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
