import React, { createContext, useState, useContext, useEffect } from 'react';
import { getUserId, getUserName, isAuthenticated } from '../utils/auth';
import { authAPI } from '../utils/api';

// Create the user context
const UserContext = createContext();

// Custom hook to use the user context
export const useUser = () => useContext(UserContext);

// UserProvider component
export const UserProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user profile on mount if authenticated
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (isAuthenticated()) {
        try {
          // Get user ID from auth
          const userId = getUserId();
          
          // Fetch full user profile from API
          const userProfile = await authAPI.getProfile();
          
          // Set current user with complete profile data
          setCurrentUser(userProfile);
        } catch (error) {
          console.error('Error fetching user profile:', error);
        }
      }
      setLoading(false);
    };

    fetchUserProfile();
  }, []);

  // Update user data in state when auth changes
  const updateUserData = async (userData) => {
    try {
      const updatedProfile = await authAPI.updateProfile(userData);
      setCurrentUser(updatedProfile);
      return updatedProfile;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  };

  const value = {
    currentUser,
    setCurrentUser,
    loading,
    updateUserData,
    isAuthenticated: isAuthenticated(),
    userId: getUserId(),
    userName: getUserName()
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export default UserContext; 