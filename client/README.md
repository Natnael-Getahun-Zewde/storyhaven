# StoryHaven 📖

A full-stack social platform where people share their personal stories and experiences with written form and pictures. Built with React, Node.js, and PostgreSQL.

### main Feed
![main Page](screenshots/storyhaven-screenshot.png)

### signup page Feed
![signup Page](screenshots/screenshot-signup.png)

### followers Feed
![followers Page](screenshots/screenshot-followers.png)
## ✨ Features

- ✅ **User Authentication** - Sign up, login, and secure sessions
- ✅ **Create Stories** - Share your experiences with images
- ✅ **Social Interactions** - Like and comment on posts
- ✅ **User Profiles** - View your post history and stats
- ✅ **Responsive Design** - Works perfectly on mobile and desktop
- ✅ **Real-time Updates** - Instant feed updates

## 🛠️ Tech Stack

| Frontend   | Backend    | Database   |
|----------- |----------- |------------|
| React.js   | Node.js    | PostgreSQL |
| JavaScript | Express.js | pg         |
| CSS3       | JWT Auth   |            |

## 🚀 Live Demo

[Coming soon ]



## 💻 Installation

```bash
# Clone the repository
git clone https://github.com/Natnael-Getahun-Zewde/storyhaven.git
cd storyhaven

# Install backend dependencies
cd server
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
# (Run the SQL in database/schema.sql)

# Start backend server
npm run dev

# In another terminal - install and start frontend
cd client
npm install
npm start