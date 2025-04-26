import React, { useState } from "react";
import { FiX } from "react-icons/fi";
import { useUser } from "../../../contexts/UserContext";
import { skillsAPI } from "../../../utils/api";

const PostListingForm = ({ onSubmit, onClose }) => {
  const { userId, currentUser } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    offer: '',
    seek: '',
    proficiency: 'Beginner',
    description: '',
    category: '',
    availability: 'Flexible',
    status: 'available'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    try {
      if (!userId) {
        throw new Error('User not authenticated. Please log in again.');
      }
      
      if (!currentUser) {
        throw new Error('User information not available. Please try again later.');
      }
      
      // Log the user info for debugging
      console.log('Current user context:', { userId, currentUser });
      
      // Create a new skill record with userId as foreign key
      // Include additional user data from currentUser context
      const skillData = {
        ...formData,
        // Add additional user information
        userName: currentUser.name || 'Unknown User',
        userLocation: currentUser.location || 'Unknown Location',
        userRating: currentUser.rating || 4.5,
        userAvailability: currentUser.availability || formData.availability
      };
      
      console.log('Sending skill data to API:', skillData);
      
      // Save to the database using the API
      const savedSkill = await skillsAPI.create(skillData);
      
      console.log('Skill created successfully:', savedSkill);
      
      // Call the onSubmit callback with the saved skill
      onSubmit(savedSkill);
    } catch (error) {
      console.error("Error saving skill:", error);
      setError(error.message || "Failed to save skill. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ color: "black" }} className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-lg mx-4 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Post New Exchange</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Skill You Offer
              </label>
              <input
                type="text"
                required
                name="offer"
                value={formData.offer}
                onChange={handleChange}
                className="w-full p-2 border rounded-lg"
                placeholder="e.g. Web Development"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Skill You Seek
              </label>
              <input
                type="text"
                required
                name="seek"
                value={formData.seek}
                onChange={handleChange}
                className="w-full p-2 border rounded-lg"
                placeholder="e.g. Graphic Design"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Category
              </label>
              <input
                type="text"
                required
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full p-2 border rounded-lg"
                placeholder="e.g. Technology, Arts, Languages"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Your Proficiency
              </label>
              <select
                name="proficiency"
                value={formData.proficiency}
                onChange={handleChange}
                className="w-full p-2 border rounded-lg"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>Expert</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Availability
              </label>
              <select
                name="availability"
                value={formData.availability}
                onChange={handleChange}
                className="w-full p-2 border rounded-lg"
              >
                <option value="Flexible">Flexible</option>
                <option value="Weekdays">Weekdays</option>
                <option value="Weekends">Weekends</option>
                <option value="Evenings">Evenings</option>
                <option value="Mornings">Mornings</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                className="w-full p-2 border rounded-lg"
                rows="3"
                placeholder="Describe what you're offering and what you're looking for..."
              ></textarea>
            </div>
            
            {/* Display current user info for verification */}
            {currentUser && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm font-medium mb-1">Posting as:</p>
                <div className="flex items-center text-sm">
                  <span className="font-medium">Name:</span>
                  <span className="ml-2 text-gray-700">{currentUser.name || 'Unknown User'}</span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="font-medium">Location:</span>
                  <span className="ml-2 text-gray-700">{currentUser.location || 'Unknown Location'}</span>
                </div>
              </div>
            )}
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="mr-2 px-4 py-2 border rounded-lg"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Posting...' : 'Post Exchange'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostListingForm; 