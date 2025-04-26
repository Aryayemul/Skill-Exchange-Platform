import React from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAuthData } from '../utils/auth';
import { FiLogOut } from 'react-icons/fi';
import { useUser } from '../contexts/UserContext';

const Logout = ({ className }) => {
  const navigate = useNavigate();
  const { setCurrentUser } = useUser();

  const handleLogout = () => {
    // Clear authentication data
    clearAuthData();
    
    // Clear user state in context
    setCurrentUser(null);
    
    // Redirect to login page
    navigate('/login');
  };

  return (
    <button
      onClick={handleLogout}
      className={`flex items-center text-red-600 hover:text-red-800 ${className || ''}`}
    >
      <FiLogOut className="mr-2" />
      <span>Logout</span>
    </button>
  );
};

export default Logout; 