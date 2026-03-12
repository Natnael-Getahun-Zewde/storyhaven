// client/src/components/Comments.js
import React, { useState, useEffect } from "react";

function Comments({ storyId }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadComments();
  }, [storyId]);

  const loadComments = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/comments/story/${storyId}`,
      );
      const data = await response.json();
      setComments(data);
    } catch (error) {
      console.error("Error loading comments:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ story_id: storyId, content: newComment }),
      });

      if (response.ok) {
        setNewComment("");
        loadComments();
      }
    } catch (error) {
      console.error("Error posting comment:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <h4>Comments ({comments.length})</h4>

      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          rows="2"
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "4px",
            border: "1px solid #d1d5db",
            marginBottom: "10px",
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "8px 16px",
            background: "#0ea5e9",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Posting..." : "Post Comment"}
        </button>
      </form>

      {comments.map((comment) => (
        <div
          key={comment.id}
          style={{
            padding: "10px",
            borderBottom: "1px solid #e5e7eb",
            marginBottom: "10px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <strong>{comment.username}</strong>
            <small>{new Date(comment.created_at).toLocaleDateString()}</small>
          </div>
          <p style={{ margin: "5px 0" }}>{comment.content}</p>
        </div>
      ))}
    </div>
  );
}

export default Comments;
