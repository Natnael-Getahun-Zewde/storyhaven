// server/models/User.js
const db = require("../config/database");
const bcrypt = require("bcryptjs");

class User {
  static async create(userData) {
    const { username, email, password } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await db.query(
      "INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email",
      [username, email, hashedPassword],
    );
    return result.rows[0];
  }

  static async findByEmail(email) {
    const result = await db.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    return result.rows[0];
  }

  static async findById(id) {
    const result = await db.query(
      "SELECT id, username, email FROM users WHERE id = $1",
      [id],
    );
    return result.rows[0];
  }

  static async comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
  }
}

module.exports = User;



// Should be something like:
const db = require('../config/database');  // Check this path
// NOT:
const db = require('./config/database');  // ❌ Wrong path
