// server/routes/comments.routes.js
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// Get comments for a story
router.get("/story/:storyId", async (req, res) => {
  try {
    const result = await db.query(
      `SELECT c.*, u.username 
       FROM comments c 
       JOIN users u ON c.user_id = u.id 
       WHERE c.story_id = $1 
       ORDER BY c.created_at DESC`,
      [req.params.storyId],
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add comment
router.post("/", async (req, res) => {
  try {
    const { story_id, content } = req.body;
    const result = await db.query(
      "INSERT INTO comments (story_id, user_id, content) VALUES ($1, $2, $3) RETURNING *",
      [story_id, req.userId, content],
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
