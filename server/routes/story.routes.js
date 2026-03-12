// Add this route
router.post("/:id/like", async (req, res) => {
  try {
    const { id } = req.params;

    // Check if like exists
    const checkResult = await pool.query(
      "SELECT id FROM likes WHERE story_id = $1 AND user_id = $2",
      [id, req.userId],
    );

    if (checkResult.rows.length > 0) {
      // Unlike
      await pool.query(
        "DELETE FROM likes WHERE story_id = $1 AND user_id = $2",
        [id, req.userId],
      );
      await pool.query(
        "UPDATE stories SET likes_count = likes_count - 1 WHERE id = $1",
        [id],
      );
      res.json({ liked: false });
    } else {
      // Like
      await pool.query(
        "INSERT INTO likes (story_id, user_id) VALUES ($1, $2)",
        [id, req.userId],
      );
      await pool.query(
        "UPDATE stories SET likes_count = likes_count + 1 WHERE id = $1",
        [id],
      );
      res.json({ liked: true });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});
