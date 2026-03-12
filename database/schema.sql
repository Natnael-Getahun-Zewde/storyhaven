-- database/schema.sql

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS stories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create stories table
CREATE TABLE IF NOT EXISTS stories (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    mood VARCHAR(50),
    is_anonymous BOOLEAN DEFAULT false,
    tags TEXT[],
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert a test user (so we can create stories)
INSERT INTO users (username, email, password_hash) 
VALUES ('testuser', 'test@example.com', 'test123')
ON CONFLICT (email) DO NOTHING;

-- Insert a sample story
INSERT INTO stories (user_id, title, content, mood) 
VALUES (1, 'Welcome to StoryHaven', 'This is your first story! Share your experiences with the world.', 'happy')
ON CONFLICT DO NOTHING;