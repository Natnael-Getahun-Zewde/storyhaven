// client/src/pages/CreateStory.js
import React, { useState } from "react";
import API from "../services/api";

function CreateStory() {
  const [form, setForm] = useState({
    title: "",
    content: "",
    mood: "happy",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await API.post("/api/stories", form);
      console.log("Story created:", response.data);
      setMessage({ type: "success", text: "Story published successfully!" });

      // Clear form
      setForm({
        title: "",
        content: "",
        mood: "happy",
      });

      // Redirect to home after 2 seconds
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
    } catch (error) {
      console.error("Error:", error);
      setMessage({
        type: "error",
        text: "Error publishing story. Make sure backend is running.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "600px",
        margin: "0 auto",
        backgroundColor: "white",
        borderRadius: "8px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      <h1 style={{ color: "#0ea5e9", marginBottom: "30px" }}>
        ✍️ Write Your Story
      </h1>

      {message && (
        <div
          style={{
            padding: "10px",
            marginBottom: "20px",
            backgroundColor: message.type === "success" ? "#d1fae5" : "#fee2e2",
            color: message.type === "success" ? "#065f46" : "#991b1b",
            borderRadius: "5px",
          }}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "20px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "5px",
              fontWeight: "bold",
              color: "#374151",
            }}
          >
            Title:
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "5px",
              border: "1px solid #d1d5db",
              fontSize: "16px",
            }}
            placeholder="Enter your story title"
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "5px",
              fontWeight: "bold",
              color: "#374151",
            }}
          >
            Your Story:
          </label>
          <textarea
            required
            rows="10"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "5px",
              border: "1px solid #d1d5db",
              fontSize: "16px",
              fontFamily: "inherit",
            }}
            placeholder="Once upon a time..."
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "5px",
              fontWeight: "bold",
              color: "#374151",
            }}
          >
            Mood:
          </label>
          <select
            value={form.mood}
            onChange={(e) => setForm({ ...form, mood: e.target.value })}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "5px",
              border: "1px solid #d1d5db",
              fontSize: "16px",
            }}
          >
            <option value="happy">😊 Happy</option>
            <option value="sad">😢 Sad</option>
            <option value="funny">😂 Funny</option>
            <option value="inspiring">✨ Inspiring</option>
            <option value="scary">😱 Scary</option>
            <option value="romantic">❤️ Romantic</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: "#0ea5e9",
            color: "white",
            padding: "12px 24px",
            border: "none",
            borderRadius: "5px",
            fontSize: "16px",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.5 : 1,
            width: "100%",
          }}
        >
          {loading ? "Publishing..." : "Publish Story"}
        </button>
      </form>

      <div style={{ marginTop: "20px", textAlign: "center" }}>
        <button
          onClick={() => (window.location.href = "/")}
          style={{
            backgroundColor: "transparent",
            color: "#6b7280",
            padding: "8px 16px",
            border: "1px solid #d1d5db",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}

export default CreateStory;




