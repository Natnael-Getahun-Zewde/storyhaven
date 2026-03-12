// client/src/pages/Home.js
import React, { useState, useEffect } from "react";
import API from "../services/api";

function Home() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await API.get("/api/stories");
      console.log("Stories:", response.data);
      setStories(response.data);
    } catch (error) {
      console.error("Error fetching stories:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <h2>Loading stories...</h2>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ color: "#0ea5e9" }}>📖 StoryHaven</h1>

      <div style={{ marginBottom: "30px" }}>
        <h2>Welcome to StoryHaven!</h2>
        <p>Share your stories with the world.</p>
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "30px" }}>
        <button
          onClick={() => (window.location.href = "/create")}
          style={{
            backgroundColor: "#0ea5e9",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          ✍️ Write a Story
        </button>
      </div>

      <h2>Latest Stories</h2>

      {stories.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            backgroundColor: "#f3f4f6",
            borderRadius: "8px",
          }}
        >
          <p>No stories yet. Be the first to share!</p>
        </div>
      ) : (
        stories.map((story) => (
          <div
            key={story.id}
            style={{
              border: "1px solid #e5e7eb",
              padding: "20px",
              margin: "15px 0",
              borderRadius: "8px",
              backgroundColor: "white",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <h3 style={{ margin: "0 0 10px 0", color: "#111827" }}>
              {story.title}
            </h3>
            <p style={{ color: "#4b5563", lineHeight: "1.6" }}>
              {story.content.substring(0, 200)}...
            </p>
            <div
              style={{
                marginTop: "15px",
                display: "flex",
                gap: "15px",
                fontSize: "14px",
                color: "#6b7280",
              }}
            >
              <span>
                By:{" "}
                {story.is_anonymous ? "Anonymous" : story.username || "Unknown"}
              </span>
              <span>Mood: {story.mood || "Not specified"}</span>
              <span>❤️ {story.likes_count || 0}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default Home;
