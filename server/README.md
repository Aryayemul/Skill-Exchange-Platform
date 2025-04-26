# SkillSwap Backend API

This is the backend API for the SkillSwap platform, a peer-to-peer skill exchange application.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the root directory with the following variables:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/skillswap
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRES_IN=90d
   ```

3. Start the server:
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/users` - Register a new user
- `POST /api/users/login` - Login user

### User
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/profile` - Get current user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)

### Listings
- `GET /api/listings` - Get all listings
- `GET /api/listings/:id` - Get listing by ID
- `POST /api/listings` - Create a new listing (protected)
- `PUT /api/listings/:id` - Update a listing (protected)
- `DELETE /api/listings/:id` - Delete a listing (protected)
- `GET /api/listings/mylistings` - Get current user's listings (protected)
- `GET /api/listings/search` - Search listings by term or skill

### Requests
- `POST /api/requests` - Create a connection request (protected)
- `GET /api/requests/sent` - Get sent requests (protected)
- `GET /api/requests/received` - Get received requests (protected)
- `PUT /api/requests/:id` - Update request status (approve/decline) (protected)
- `GET /api/requests/check` - Check request status between users (protected)

### Messages
- `POST /api/messages` - Send a message (protected)
- `GET /api/messages` - Get all conversations (protected)
- `GET /api/messages/:userId` - Get conversation with specific user (protected) 