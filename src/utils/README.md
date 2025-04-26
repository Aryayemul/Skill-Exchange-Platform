# Authentication System

This document outlines the authentication system implemented for the SkillSwap platform.

## Overview

The authentication system uses JWT (JSON Web Tokens) for secure user authentication. When a user registers or logs in, the server generates a token that is stored in the browser's localStorage. This token is then used to authenticate subsequent API requests.

## Key Files

- **auth.js**: Utility functions for authentication management
- **api.js**: API services for making authenticated requests
- **ProtectedRoute.jsx**: React component to protect routes that require authentication
- **Logout.jsx**: Component for user logout functionality
- **Navigation.jsx**: Navigation bar with conditional rendering based on auth state

## Authentication Flow

1. **Registration**: User fills out the registration form and submits. The data is sent to the server, and if valid, a JWT token is returned and stored.

2. **Login**: User provides credentials which are validated by the server. Upon successful authentication, a JWT token is returned and stored.

3. **Protected Routes**: Routes that require authentication are wrapped with the `ProtectedRoute` component which verifies if the user is authenticated. If not, they are redirected to the login page.

4. **API Requests**: Authenticated API requests include the JWT token in the Authorization header using the `getAuthHeader` utility.

5. **Logout**: Clears authentication data from localStorage and redirects to login.

## Usage

### Check Authentication Status

```javascript
import { isAuthenticated } from '../utils/auth';

// In a component
if (isAuthenticated()) {
  // User is logged in
} else {
  // User is not logged in
}
```

### Get User Information

```javascript
import { getUserId, getUserName } from '../utils/auth';

const userId = getUserId();
const userName = getUserName();
```

### Making Authenticated API Requests

```javascript
import { authAPI, listingsAPI } from '../utils/api';

// Get user profile (authenticated request)
const getUserProfile = async () => {
  try {
    const profile = await authAPI.getProfile();
    return profile;
  } catch (error) {
    console.error('Error fetching profile:', error);
  }
};

// Create a new listing (authenticated request)
const createListing = async (listingData) => {
  try {
    const newListing = await listingsAPI.create(listingData);
    return newListing;
  } catch (error) {
    console.error('Error creating listing:', error);
  }
};
```

## Security Considerations

- Tokens are stored in localStorage, which can be vulnerable to XSS attacks. For higher security, consider using HTTP-only cookies instead.
- Implement token expiration and refresh token mechanisms for improved security.
- Add CSRF protection for additional security if needed. 