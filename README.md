# SkillSwap Platform

A peer-to-peer platform for exchanging skills and knowledge. Connect with people who want to learn what you know, and teach what they know.

## Features

- User authentication and profiles
- Search and filter skill listings
- Connection request system with approvals
- Messaging between connected users
- Responsive mobile-friendly design

## Tech Stack

### Frontend
- React.js with Vite
- Tailwind CSS for styling
- React Icons
- React Router for navigation

### Backend
- Node.js + Express
- MongoDB with Mongoose
- JWT Authentication
- RESTful API architecture

## Setup Instructions

### Frontend

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

### Backend

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with the following variables:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/skillswap
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRES_IN=90d
   ```

4. Start the server:
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## Project Structure

- `/src` - Frontend React code
  - `/Components` - UI components
  - `/Sections` - Page sections
  - `/pages` - Route pages
  - `/assets` - Static assets
  
- `/server` - Backend Node.js code
  - `/config` - Database configuration
  - `/controllers` - Route controllers
  - `/middleware` - Express middleware
  - `/models` - Database models
  - `/routes` - API routes
