// client/src/App.js - SOCIAL MEDIA VERSION
import React, { useState, useEffect } from "react";

function App() {
  const [page, setPage] = useState("feed");
  const [backendStatus, setBackendStatus] = useState("Checking backend...");
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("forYou"); // forYou or following
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("happy");
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);

  // Check if user is already logged in
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Check backend connection
  useEffect(() => {
    fetch("http://localhost:5000")
      .then((res) => res.json())
      .then((data) => {
        setBackendStatus(`✅ Connected: ${data.message}`);
      })
      .catch(() => {
        setBackendStatus("❌ Cannot connect to backend");
      });
  }, []);

  // Load stories
  useEffect(() => {
    if (page === "feed") {
      loadStories();
    } else if (page === "profile") {
      loadUserStories();
    }
  }, [page, activeTab]);

  const loadStories = () => {
    setLoading(true);
    fetch("http://localhost:5000/api/stories")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          // Sort by latest first
          const sorted = data.sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at),
          );
          setStories(sorted);
        } else {
          setStories([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading stories:", err);
        setLoading(false);
      });
  };

  const loadUserStories = () => {
    if (!user) return;
    setLoading(true);
    fetch(`http://localhost:5000/api/stories?user_id=${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setStories(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading user stories:", err);
        setLoading(false);
      });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch("http://localhost:5000/api/upload/image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      setImage(data.url);
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Error uploading image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!user) {
      setShowLoginModal(true);
      return;
    }

    const newStory = {
      title: title || "Untitled",
      content,
      mood,
      image_url: image,
      user_id: user.id,
      username: user.username,
      created_at: new Date().toISOString(),
      likes_count: 0,
      comments_count: 0,
    };

    fetch("http://localhost:5000/api/stories", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newStory),
    })
      .then((res) => res.json())
      .then((data) => {
        // Add new story to the top of feed
        setStories([data, ...stories]);
        setTitle("");
        setContent("");
        setMood("happy");
        setImage(null);
        setShowCreatePost(false);

        // Add notification
        addNotification("Your story was posted successfully!", "success");
      })
      .catch((err) => {
        console.error("Error:", err);
        alert("Error publishing story");
      });
  };

  const handleLike = async (storyId) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/stories/${storyId}/like`,
        {
          method: "POST",
        },
      );
      const data = await response.json();

      setStories(
        stories.map((story) =>
          story.id === storyId
            ? {
                ...story,
                likes_count: data.liked
                  ? story.likes_count + 1
                  : story.likes_count - 1,
                liked: data.liked,
              }
            : story,
        ),
      );

      // Add notification for like
      if (data.liked) {
        addNotification("You liked a story!", "info");
      }
    } catch (error) {
      console.error("Error liking story:", error);
    }
  };

  const handleFollow = (userId) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    // Implement follow logic here
    addNotification(`You are now following this user!`, "success");
  };

  const addNotification = (message, type = "info") => {
    const newNotif = {
      id: Date.now(),
      message,
      type,
      read: false,
      time: new Date().toLocaleTimeString(),
    };
    setNotifications([newNotif, ...notifications]);

    // Auto remove after 5 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== newNotif.id));
    }, 5000);
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setMobileMenuOpen(false);
    setPage("feed");
    addNotification("Logged out successfully", "info");
  };

  // Login Modal Component
  const LoginModal = ({ onClose }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
      username: "",
      email: "",
      password: "",
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value,
      });
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setError("");
      setLoading(true);

      const endpoint = isLogin ? "login" : "register";

      try {
        const response = await fetch(
          `http://localhost:5000/api/auth/${endpoint}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
          },
        );

        const data = await response.json();

        if (response.ok) {
          setUser(data.user);
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          onClose();
          addNotification(`Welcome, ${data.user.username}! 🎉`, "success");
        } else {
          setError(data.error || "Authentication failed");
        }
      } catch (err) {
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    return (
      <div style={styles.modalOverlay}>
        <div style={styles.modal}>
          <button onClick={onClose} style={styles.closeButton}>
            ✕
          </button>

          <h2 style={styles.modalTitle}>
            {isLogin ? "Welcome Back! 👋" : "Join StoryHaven ✨"}
          </h2>

          {error && <div style={styles.errorMessage}>{error}</div>}

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                style={styles.input}
                placeholder="Username"
              />
            )}

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              style={styles.input}
              placeholder="Email"
            />

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              style={styles.input}
              placeholder={isLogin ? "Password" : "Password (min 6 characters)"}
              minLength={isLogin ? undefined : 6}
            />

            <button
              type="submit"
              disabled={loading}
              style={styles.submitButton}
            >
              {loading ? "Please wait..." : isLogin ? "Log In" : "Sign Up"}
            </button>
          </form>

          <p style={styles.switchText}>
            {isLogin ? "New here? " : "Already have an account? "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
                setFormData({ username: "", email: "", password: "" });
              }}
              style={styles.switchButton}
            >
              {isLogin ? "Create Account" : "Log In"}
            </button>
          </p>
        </div>
      </div>
    );
  };

  // Create Post Component
  const CreatePost = () => (
    <div style={styles.createPostContainer}>
      <div style={styles.createPostHeader}>
        <h3 style={styles.createPostTitle}>Create Post</h3>
        <button
          onClick={() => setShowCreatePost(false)}
          style={styles.closeButton}
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={styles.postInput}
          placeholder="Post title (optional)"
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows="4"
          style={styles.postTextarea}
          placeholder="What's on your mind?"
        />

        <div style={styles.mediaUploadSection}>
          <label style={styles.mediaUploadLabel}>
            📷 Add Image
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: "none" }}
            />
          </label>

          {uploading && <span style={styles.uploadingText}>Uploading...</span>}

          {image && (
            <div style={styles.imagePreview}>
              <img src={image} alt="Preview" style={styles.previewImage} />
              <button onClick={() => setImage(null)} style={styles.removeImage}>
                ✕
              </button>
            </div>
          )}
        </div>

        <select
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          style={styles.moodSelect}
        >
          <option value="happy">😊 Happy</option>
          <option value="sad">😢 Sad</option>
          <option value="funny">😂 Funny</option>
          <option value="inspiring">✨ Inspiring</option>
          <option value="scary">😱 Scary</option>
          <option value="romantic">❤️ Romantic</option>
        </select>

        <button type="submit" style={styles.postButton}>
          Post Story 📤
        </button>
      </form>
    </div>
  );

  // Post Component
  const Post = ({ story }) => (
    <div style={styles.postCard}>
      {/* Post Header */}
      <div style={styles.postHeader}>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>
            {story.username?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <div style={styles.username}>{story.username || "Anonymous"}</div>
            <div style={styles.postTime}>
              {new Date(story.created_at).toLocaleDateString()} · {story.mood}
            </div>
          </div>
        </div>

        {user && user.id !== story.user_id && (
          <button
            onClick={() => handleFollow(story.user_id)}
            style={styles.followButton}
          >
            Follow +
          </button>
        )}
      </div>

      {/* Post Content */}
      <div style={styles.postContent}>
        {story.title && <h4 style={styles.postTitle}>{story.title}</h4>}
        <p style={styles.postText}>{story.content}</p>
      </div>

      {/* Post Image */}
      {story.image_url && (
        <div style={styles.postImageContainer}>
          <img src={story.image_url} alt="Post" style={styles.postImage} />
        </div>
      )}

      {/* Post Stats */}
      <div style={styles.postStats}>
        <span>❤️ {story.likes_count || 0} likes</span>
        <span>💬 {story.comments_count || 0} comments</span>
      </div>

      {/* Post Actions */}
      <div style={styles.postActions}>
        <button
          onClick={() => handleLike(story.id)}
          style={{
            ...styles.actionButton,
            color: story.liked ? "#ef4444" : "#6b7280",
          }}
        >
          {story.liked ? "❤️ Liked" : "🤍 Like"}
        </button>
        <button style={styles.actionButton}>💬 Comment</button>
        <button style={styles.actionButton}>🔗 Share</button>
      </div>
    </div>
  );

  // Feed Page
  const FeedPage = () => (
    <div>
      {/* Stories/Tabs */}
      <div style={styles.tabsContainer}>
        <button
          onClick={() => setActiveTab("forYou")}
          style={{
            ...styles.tab,
            borderBottom: activeTab === "forYou" ? "3px solid #0ea5e9" : "none",
            color: activeTab === "forYou" ? "#0ea5e9" : "#6b7280",
          }}
        >
          For You 🔥
        </button>
        <button
          onClick={() => setActiveTab("following")}
          style={{
            ...styles.tab,
            borderBottom:
              activeTab === "following" ? "3px solid #0ea5e9" : "none",
            color: activeTab === "following" ? "#0ea5e9" : "#6b7280",
          }}
        >
          Following 👥
        </button>
      </div>

      {/* Create Post Prompt */}
      {user && !showCreatePost && (
        <div
          style={styles.createPrompt}
          onClick={() => setShowCreatePost(true)}
        >
          <div style={styles.avatar}>{user.username[0].toUpperCase()}</div>
          <input
            type="text"
            placeholder="What's on your mind?"
            style={styles.promptInput}
            readOnly
          />
        </div>
      )}

      {/* Create Post Form */}
      {showCreatePost && <CreatePost />}

      {/* Posts Feed */}
      <div style={styles.feed}>
        {loading ? (
          <div style={styles.loading}>Loading posts...</div>
        ) : stories.length === 0 ? (
          <div style={styles.emptyFeed}>
            <p>No posts yet</p>
            {!user && (
              <button
                onClick={() => setShowLoginModal(true)}
                style={styles.loginPromptButton}
              >
                Login to be the first to post! 🚀
              </button>
            )}
          </div>
        ) : (
          stories.map((story) => <Post key={story.id} story={story} />)
        )}
      </div>
    </div>
  );

  // Profile Page
  const ProfilePage = () => (
    <div style={styles.profileContainer}>
      {/* Profile Header */}
      <div style={styles.profileHeader}>
        <div style={styles.profileAvatar}>
          {user?.username[0].toUpperCase()}
        </div>
        <h2 style={styles.profileName}>{user?.username}</h2>
        <p style={styles.profileEmail}>{user?.email}</p>

        <div style={styles.profileStats}>
          <div style={styles.statItem}>
            <span style={styles.statNumber}>{stories.length}</span>
            <span style={styles.statLabel}>Posts</span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statNumber}>0</span>
            <span style={styles.statLabel}>Followers</span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statNumber}>0</span>
            <span style={styles.statLabel}>Following</span>
          </div>
        </div>
      </div>

      {/* User's Posts */}
      <div style={styles.profilePosts}>
        <h3 style={styles.profilePostsTitle}>Your Posts</h3>
        {stories.length === 0 ? (
          <div style={styles.emptyProfilePosts}>
            <p>You haven't posted anything yet</p>
            <button
              onClick={() => {
                setPage("feed");
                setShowCreatePost(true);
              }}
              style={styles.createPostButton}
            >
              Create your first post ✨
            </button>
          </div>
        ) : (
          stories.map((story) => <Post key={story.id} story={story} />)
        )}
      </div>
    </div>
  );

  // Notifications Panel
  const NotificationsPanel = () => (
    <div style={styles.notificationsPanel}>
      <div style={styles.notificationsHeader}>
        <h3>Notifications</h3>
        {notifications.length > 0 && (
          <button onClick={markAllAsRead} style={styles.markReadButton}>
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p style={styles.noNotifications}>No notifications</p>
      ) : (
        notifications.map((notif) => (
          <div
            key={notif.id}
            style={{
              ...styles.notificationItem,
              backgroundColor: notif.read ? "transparent" : "#f0f9ff",
            }}
          >
            <p style={styles.notificationMessage}>{notif.message}</p>
            <small style={styles.notificationTime}>{notif.time}</small>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div style={styles.app}>
      {/* Backend Status */}
      <div
        style={{
          ...styles.statusBar,
          backgroundColor: backendStatus.includes("✅") ? "#d4edda" : "#f8d7da",
          color: backendStatus.includes("✅") ? "#155724" : "#721c24",
        }}
      >
        {backendStatus}
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <LoginModal onClose={() => setShowLoginModal(false)} />
      )}

      {/* Notifications Panel */}
      {showNotifications && <NotificationsPanel />}

      {/* Navigation */}
      <nav style={styles.navbar}>
        <div style={styles.navContainer}>
          <h1
            style={styles.logo}
            onClick={() => {
              setPage("feed");
              setMobileMenuOpen(false);
            }}
          >
            📖 StoryHaven
          </h1>

          {/* Desktop Menu */}
          <div style={styles.desktopMenu}>
            {user ? (
              <>
                <button
                  onClick={() => setPage("feed")}
                  style={styles.navButton}
                >
                  🏠 Home
                </button>
                <button
                  onClick={() => setPage("profile")}
                  style={styles.navButton}
                >
                  👤 Profile
                </button>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  style={styles.navButton}
                >
                  🔔{" "}
                  {notifications.filter((n) => !n.read).length > 0 && (
                    <span style={styles.notificationBadge}>
                      {notifications.filter((n) => !n.read).length}
                    </span>
                  )}
                </button>
                <span style={styles.userName}>👋 {user.username}</span>
                <button onClick={handleLogout} style={styles.logoutButton}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setPage("feed")}
                  style={styles.navButton}
                >
                  🏠 Home
                </button>
                <button
                  onClick={() => setShowLoginModal(true)}
                  style={styles.loginButton}
                >
                  Login / Sign Up
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={styles.mobileMenuButton}
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div style={styles.mobileMenu}>
            {user ? (
              <>
                <button
                  onClick={() => {
                    setPage("feed");
                    setMobileMenuOpen(false);
                  }}
                >
                  🏠 Home
                </button>
                <button
                  onClick={() => {
                    setPage("profile");
                    setMobileMenuOpen(false);
                  }}
                >
                  👤 Profile
                </button>
                <button
                  onClick={() => {
                    setShowNotifications(true);
                    setMobileMenuOpen(false);
                  }}
                >
                  🔔 Notifications
                </button>
                <button onClick={handleLogout}>🚪 Logout</button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    setPage("feed");
                    setMobileMenuOpen(false);
                  }}
                >
                  🏠 Home
                </button>
                <button
                  onClick={() => {
                    setShowLoginModal(true);
                    setMobileMenuOpen(false);
                  }}
                >
                  🔐 Login / Sign Up
                </button>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main style={styles.mainContent}>
        {page === "feed" ? <FeedPage /> : <ProfilePage />}
      </main>

      {/* Quick Post Button (Mobile) */}
      {user && !showCreatePost && (
        <button
          onClick={() => setShowCreatePost(true)}
          style={styles.quickPostButton}
        >
          ✍️
        </button>
      )}
    </div>
  );
}

// Styles Object
const styles = {
  app: {
    minHeight: "100vh",
    backgroundColor: "#f3f4f6",
  },

  statusBar: {
    padding: "8px 12px",
    textAlign: "center",
    fontSize: "14px",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  },

  navbar: {
    backgroundColor: "#0ea5e9",
    padding: "12px 16px",
    color: "white",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    position: "sticky",
    top: "36px",
    zIndex: 999,
  },

  navContainer: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  logo: {
    margin: 0,
    cursor: "pointer",
    fontSize: "clamp(18px, 5vw, 24px)",
    fontWeight: "bold",
  },

  desktopMenu: {
    display: "none",
    alignItems: "center",
    gap: "10px",
    "@media (min-width: 768px)": {
      display: "flex",
    },
  },

  navButton: {
    background: "none",
    border: "none",
    color: "white",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "15px",
  },

  userName: {
    padding: "8px 12px",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: "20px",
    fontSize: "14px",
  },

  loginButton: {
    backgroundColor: "white",
    color: "#0ea5e9",
    border: "none",
    padding: "8px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
  },

  logoutButton: {
    backgroundColor: "#ef4444",
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
  },

  mobileMenuButton: {
    display: "block",
    background: "none",
    border: "none",
    color: "white",
    fontSize: "24px",
    cursor: "pointer",
    padding: "8px",
    "@media (min-width: 768px)": {
      display: "none",
    },
  },

  mobileMenu: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginTop: "12px",
    padding: "12px",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: "8px",
    "& button": {
      background: "none",
      border: "none",
      color: "white",
      padding: "12px",
      fontSize: "16px",
      textAlign: "left",
      width: "100%",
      borderRadius: "8px",
      cursor: "pointer",
    },
  },

  mainContent: {
    maxWidth: "800px",
    margin: "0 auto",
    padding: "20px 16px",
  },

  // Modal Styles
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2000,
    padding: "20px",
  },

  modal: {
    backgroundColor: "white",
    padding: "30px 20px",
    borderRadius: "16px",
    maxWidth: "400px",
    width: "100%",
    position: "relative",
    maxHeight: "90vh",
    overflowY: "auto",
  },

  closeButton: {
    position: "absolute",
    top: "15px",
    right: "15px",
    background: "none",
    border: "none",
    fontSize: "20px",
    cursor: "pointer",
    color: "#666",
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  modalTitle: {
    textAlign: "center",
    marginBottom: "25px",
    fontSize: "24px",
  },

  errorMessage: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "20px",
    textAlign: "center",
    fontSize: "14px",
  },

  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "16px",
    marginBottom: "15px",
  },

  submitButton: {
    width: "100%",
    padding: "14px",
    backgroundColor: "#0ea5e9",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "10px",
  },

  switchText: {
    textAlign: "center",
    marginTop: "20px",
    fontSize: "15px",
  },

  switchButton: {
    background: "none",
    border: "none",
    color: "#0ea5e9",
    cursor: "pointer",
    textDecoration: "underline",
    fontSize: "15px",
  },

  // Tabs
  tabsContainer: {
    display: "flex",
    gap: "20px",
    marginBottom: "20px",
    borderBottom: "2px solid #e5e7eb",
  },

  tab: {
    background: "none",
    border: "none",
    padding: "12px 0",
    fontSize: "18px",
    fontWeight: "bold",
    cursor: "pointer",
    width: "50%",
  },

  // Create Post
  createPrompt: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "16px",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
    border: "1px solid #e5e7eb",
  },

  promptInput: {
    flex: 1,
    padding: "12px",
    borderRadius: "30px",
    border: "1px solid #e5e7eb",
    fontSize: "16px",
    cursor: "pointer",
  },

  createPostContainer: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "20px",
    border: "1px solid #e5e7eb",
  },

  createPostHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },

  createPostTitle: {
    margin: 0,
    fontSize: "18px",
  },

  postInput: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
    fontSize: "16px",
    marginBottom: "12px",
  },

  postTextarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
    fontSize: "16px",
    marginBottom: "12px",
    fontFamily: "inherit",
  },

  mediaUploadSection: {
    marginBottom: "12px",
  },

  mediaUploadLabel: {
    display: "inline-block",
    padding: "8px 16px",
    backgroundColor: "#f3f4f6",
    borderRadius: "20px",
    cursor: "pointer",
    fontSize: "14px",
  },

  uploadingText: {
    marginLeft: "10px",
    color: "#0ea5e9",
    fontSize: "14px",
  },

  imagePreview: {
    position: "relative",
    marginTop: "10px",
  },

  previewImage: {
    maxWidth: "200px",
    maxHeight: "200px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
  },

  removeImage: {
    position: "absolute",
    top: "5px",
    left: "5px",
    backgroundColor: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "50%",
    width: "25px",
    height: "25px",
    cursor: "pointer",
  },

  moodSelect: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
    fontSize: "16px",
    marginBottom: "12px",
    backgroundColor: "white",
  },

  postButton: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#0ea5e9",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  // Post Card
  postCard: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "20px",
    border: "1px solid #e5e7eb",
  },

  postHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },

  userInfo: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
  },

  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "#0ea5e9",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    fontWeight: "bold",
  },

  username: {
    fontWeight: "bold",
    fontSize: "16px",
  },

  postTime: {
    fontSize: "12px",
    color: "#6b7280",
    marginTop: "2px",
  },

  followButton: {
    backgroundColor: "#0ea5e9",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    cursor: "pointer",
  },

  postContent: {
    marginBottom: "15px",
  },

  postTitle: {
    margin: "0 0 8px 0",
    fontSize: "18px",
  },

  postText: {
    margin: 0,
    lineHeight: "1.6",
    color: "#374151",
  },

  postImageContainer: {
    marginBottom: "15px",
  },

  postImage: {
    maxWidth: "100%",
    maxHeight: "400px",
    borderRadius: "8px",
  },

  postStats: {
    display: "flex",
    gap: "20px",
    fontSize: "14px",
    color: "#6b7280",
    padding: "10px 0",
    borderTop: "1px solid #e5e7eb",
  },

  postActions: {
    display: "flex",
    gap: "10px",
    borderTop: "1px solid #e5e7eb",
    paddingTop: "10px",
  },

  actionButton: {
    flex: 1,
    background: "none",
    border: "none",
    padding: "8px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    color: "#6b7280",
  },

  // Feed
  feed: {
    marginTop: "20px",
  },

  loading: {
    textAlign: "center",
    padding: "40px",
    color: "#6b7280",
  },

  emptyFeed: {
    textAlign: "center",
    padding: "60px 20px",
    backgroundColor: "white",
    borderRadius: "12px",
    border: "1px solid #e5e7eb",
  },

  loginPromptButton: {
    marginTop: "20px",
    padding: "12px 24px",
    backgroundColor: "#0ea5e9",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    cursor: "pointer",
  },

  // Profile
  profileContainer: {
    backgroundColor: "white",
    borderRadius: "12px",
    overflow: "hidden",
  },

  profileHeader: {
    padding: "30px 20px",
    textAlign: "center",
    borderBottom: "1px solid #e5e7eb",
  },

  profileAvatar: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    backgroundColor: "#0ea5e9",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "36px",
    fontWeight: "bold",
    margin: "0 auto 15px",
  },

  profileName: {
    margin: "0 0 5px 0",
    fontSize: "24px",
  },

  profileEmail: {
    color: "#6b7280",
    marginBottom: "20px",
  },

  profileStats: {
    display: "flex",
    justifyContent: "center",
    gap: "30px",
  },

  statItem: {
    textAlign: "center",
  },

  statNumber: {
    display: "block",
    fontSize: "24px",
    fontWeight: "bold",
  },

  statLabel: {
    fontSize: "14px",
    color: "#6b7280",
  },

  profilePosts: {
    padding: "20px",
  },

  profilePostsTitle: {
    margin: "0 0 20px 0",
  },

  emptyProfilePosts: {
    textAlign: "center",
    padding: "40px",
    color: "#6b7280",
  },

  createPostButton: {
    marginTop: "15px",
    padding: "12px 24px",
    backgroundColor: "#0ea5e9",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },

  // Notifications
  notificationsPanel: {
    position: "fixed",
    top: "120px",
    right: "20px",
    width: "300px",
    maxHeight: "400px",
    overflowY: "auto",
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    border: "1px solid #e5e7eb",
    zIndex: 1000,
  },

  notificationsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px",
    borderBottom: "1px solid #e5e7eb",
  },

  markReadButton: {
    background: "none",
    border: "none",
    color: "#0ea5e9",
    cursor: "pointer",
    fontSize: "12px",
  },

  noNotifications: {
    padding: "30px",
    textAlign: "center",
    color: "#6b7280",
  },

  notificationItem: {
    padding: "15px",
    borderBottom: "1px solid #e5e7eb",
    cursor: "pointer",
  },

  notificationMessage: {
    margin: "0 0 5px 0",
    fontSize: "14px",
  },

  notificationTime: {
    fontSize: "11px",
    color: "#9ca3af",
  },

  notificationBadge: {
    position: "absolute",
    top: "-5px",
    right: "-5px",
    backgroundColor: "#ef4444",
    color: "white",
    fontSize: "11px",
    padding: "2px 5px",
    borderRadius: "10px",
    minWidth: "18px",
    textAlign: "center",
  },

  // Quick Post Button (Mobile)
  quickPostButton: {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "#0ea5e9",
    color: "white",
    border: "none",
    fontSize: "24px",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 998,
  },
};

export default App;
