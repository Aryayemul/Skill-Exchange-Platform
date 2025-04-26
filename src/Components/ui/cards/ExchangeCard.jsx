import React, { useState, useEffect } from "react";
import { FiMessageSquare, FiX, FiUserPlus, FiUserCheck, FiEdit, FiVideo, FiSave } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import SkillBadge from "../badges/SkillBadge";
import RatingStars from "../badges/RatingStars";
import { skillsAPI, requestsAPI } from "../../../utils/api";

const ExchangeCard = ({ listing, users, onMessage, currentUserId, onDelete }) => {
  const navigate = useNavigate();
  
  // Use embedded user data directly from listing if available, fallback to finding in users array
  const useEmbeddedUserData = listing.userName && listing.userLocation;
  
  // Either use embedded user data or look up in users array
  const user = useEmbeddedUserData ? {
    id: listing.userId,
    name: listing.userName,
    rating: listing.userRating || 0,
    location: listing.userLocation,
    availability: listing.userAvailability || listing.availability || 'Flexible'
  } : (users.find((u) => u.id === listing.userId) || {
    name: "Unknown User",
    rating: 0,
    location: "Unknown Location",
    availability: "Unknown"
  });
  
  const [requestStatus, setRequestStatus] = useState(null); // null, pending, approved, declined
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSendingRequest, setIsSendingRequest] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editFormData, setEditFormData] = useState({
    offer: listing.offer,
    seek: listing.seek,
    description: listing.description,
    proficiency: listing.proficiency || 'Intermediate',
    availability: listing.availability || 'Flexible',
    category: listing.category || 'Other'
  });
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Ensure consistent type comparison by converting both to strings
  const isOwnListing = String(listing.userId) === String(currentUserId);
  
  console.log('Debug listing.userId:', listing.userId, typeof listing.userId);
  console.log('Debug currentUserId:', currentUserId, typeof currentUserId);
  console.log('Is own listing?', isOwnListing);

  // Fetch request status from the backend
  useEffect(() => {
    const fetchRequestStatus = async () => {
      if (!isOwnListing && listing._id) {
        try {
          console.log('Checking request status for skill:', listing._id);
          const response = await requestsAPI.checkStatus(listing._id);
          console.log('Request status response:', response);
          setRequestStatus(response.status);
        } catch (error) {
          console.error("Error checking request status:", error);
        }
      }
    };
    
    fetchRequestStatus();
  }, [listing._id, isOwnListing, currentUserId]);

  const handleRequestSubmit = async () => {
    if (requestMessage.trim()) {
      try {
        setIsSendingRequest(true);
        console.log('Submitting request for skill:', listing._id);
        
        // Send the request using the API
        const requestData = {
          skillId: listing._id,
          message: requestMessage
        };
        
        const response = await requestsAPI.create(requestData);
        console.log('Request created:', response);
        
        // Update local state
        setRequestStatus('pending');
        setShowRequestForm(false);
        
        // Success message
        alert(`Request sent to ${user.name} for skill "${listing.offer}"`);
      } catch (error) {
        console.error("Error sending request:", error);
        alert("Failed to send request. Please try again.");
      } finally {
        setIsSendingRequest(false);
      }
    }
  };

  const handleDeleteSkill = async () => {
    if (window.confirm("Are you sure you want to delete this skill exchange?")) {
      try {
        setIsDeleting(true);
        // Delete the skill using the API
        await skillsAPI.delete(listing._id);
        
        // Call the onDelete callback if provided
        if (onDelete) {
          onDelete(listing._id);
        }
      } catch (error) {
        console.error("Error deleting skill:", error);
        alert("Failed to delete skill. Please try again.");
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleEditSkill = () => {
    setShowEditForm(true);
  };
  
  const handleEditFormSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      
      // Update the skill using the API
      const updatedSkill = await skillsAPI.update(listing._id, editFormData);
      
      // Close the form
      setShowEditForm(false);
      
      // Show success message
      alert("Skill updated successfully!");
      
      // Refresh the page to see the updated skill
      window.location.reload();
    } catch (error) {
      console.error("Error updating skill:", error);
      alert("Failed to update skill: " + error.message);
    } finally {
      setIsUpdating(false);
    }
  };
  
  const handleStartCall = () => {
    // Navigate to call page with the user ID
    navigate(`/call/${user.id}`);
  };

  const renderActionButton = () => {
    if (isOwnListing) {
      return (
        <div className="flex flex-col space-y-2">
          <button 
            className="flex items-center text-gray-600 hover:text-blue-600"
            onClick={(e) => {
              e.stopPropagation();
              handleEditSkill();
            }}
          >
            <FiEdit className="w-5 h-5 mr-1" />
            <span className="text-sm">Edit</span>
          </button>
          <button 
            className="flex items-center text-gray-600 hover:text-red-600"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteSkill();
            }}
            disabled={isDeleting}
          >
            <FiX className="w-5 h-5 mr-1" />
            <span className="text-sm">{isDeleting ? 'Deleting...' : 'Delete'}</span>
          </button>
        </div>
      );
    } else if (requestStatus === 'approved') {
      return (
        <div className="flex items-center">
          <FiUserCheck className="w-5 h-5 text-green-600 mr-1" />
          <span className="text-sm text-green-600">Connected</span>
        </div>
      );
    } else if (requestStatus === 'pending') {
      return (
        <div className="flex items-center">
          <FiUserPlus className="w-5 h-5 text-blue-600 mr-1" />
          <span className="text-sm text-blue-600">Pending</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center">
          <FiUserPlus className="w-5 h-5 text-blue-600 mr-1" />
          <span className="text-sm text-blue-600">Request</span>
        </div>
      );
    }
  };

  return (
    <div className={`w-full bg-white rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow border ${isOwnListing ? 'border-blue-200 bg-blue-50' : 'border-gray-100'}`}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xl font-semibold text-black">{user.name}</h3>
          <div className="flex items-center mt-1 space-x-2">
            <RatingStars rating={user.rating} />
            <span className="text-gray-500">• {user.location}</span>
            {isOwnListing && <span className="text-blue-600 text-xs ml-2">(Your listing)</span>}
          </div>
        </div>
        <div className="flex space-x-2">
          {isOwnListing ? (
            renderActionButton()
          ) : (
            <>
              <button
                onClick={() => {
                  if (requestStatus === null) {
                    console.log('Opening request form');
                    setShowRequestForm(true);
                  } else {
                    console.log('Cannot request: current status =', requestStatus);
                  }
                }}
                className={`p-1 hover:bg-gray-100 rounded-full flex items-center ${requestStatus === null ? 'cursor-pointer' : 'cursor-default'}`}
                disabled={requestStatus !== null}
              >
                {renderActionButton()}
              </button>
              
              {requestStatus === 'approved' && (
                <>
                  <button
                    onClick={() => onMessage(user.id)}
                    className="p-1 hover:bg-gray-100 rounded-full"
                    title="Send Message"
                  >
                    <FiMessageSquare className="w-5 h-5 text-blue-600" />
                  </button>
                  <button
                    onClick={handleStartCall}
                    className="p-1 hover:bg-gray-100 rounded-full"
                    title="Start Video Call"
                  >
                    <FiVideo className="w-5 h-5 text-green-600" />
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className="mt-2 space-y-1">
        <div style={{ color: "black" }} className="flex items-center space-x-2">
          <span className="font-medium">Offers:</span>
          <SkillBadge skill={listing.offer} type="offer" />
          {listing.category && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {listing.category}
            </span>
          )}
        </div>
        <div style={{ color: "black" }} className="flex items-center space-x-2">
          <span className="font-medium">Seeks:</span>
          <SkillBadge skill={listing.seek} type="seek" />
        </div>
        <p className="text-gray-600 mt-1 text-sm">{listing.description}</p>
        <div className="flex items-center space-x-3 text-xs text-gray-500">
          <span>Proficiency: {listing.proficiency}</span>
          <span>•</span>
          <span>Availability: {user.availability}</span>
          {listing.createdAt && (
            <>
              <span>•</span>
              <span>Posted: {new Date(listing.createdAt).toLocaleDateString()}</span>
            </>
          )}
        </div>
      </div>

      {showRequestForm && !isOwnListing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-lg mx-4 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Request to Connect</h3>
              <button
                onClick={() => setShowRequestForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>
            <p className="mb-4">Send a request to {user.name} explaining why you want to connect for {listing.offer}:</p>
            <textarea
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              className="w-full p-3 border rounded-lg mb-4"
              rows="4"
              placeholder="Introduce yourself and explain why you're interested in this skill exchange..."
              style={{ color: "black" }}
            ></textarea>
            <div className="flex justify-end">
              <button
                onClick={handleRequestSubmit}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                disabled={!requestMessage.trim() || isSendingRequest}
              >
                {isSendingRequest ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-lg mx-4 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Edit Skill Exchange</h3>
              <button
                onClick={() => setShowEditForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleEditFormSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    I can offer
                  </label>
                  <input
                    type="text"
                    value={editFormData.offer}
                    onChange={(e) => setEditFormData({ ...editFormData, offer: e.target.value })}
                    className="w-full p-3 border rounded-lg"
                    style={{ color: "black" }}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    I'm seeking
                  </label>
                  <input
                    type="text"
                    value={editFormData.seek}
                    onChange={(e) => setEditFormData({ ...editFormData, seek: e.target.value })}
                    className="w-full p-3 border rounded-lg"
                    style={{ color: "black" }}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    value={editFormData.description}
                    onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                    className="w-full p-3 border rounded-lg"
                    style={{ color: "black" }}
                    rows="3"
                    required
                  ></textarea>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Proficiency
                    </label>
                    <select
                      value={editFormData.proficiency}
                      onChange={(e) => setEditFormData({ ...editFormData, proficiency: e.target.value })}
                      className="w-full p-3 border rounded-lg"
                      style={{ color: "black" }}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                      <option value="Expert">Expert</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Availability
                    </label>
                    <select
                      value={editFormData.availability}
                      onChange={(e) => setEditFormData({ ...editFormData, availability: e.target.value })}
                      className="w-full p-3 border rounded-lg"
                      style={{ color: "black" }}
                    >
                      <option value="Flexible">Flexible</option>
                      <option value="Weekdays">Weekdays</option>
                      <option value="Weekends">Weekends</option>
                      <option value="Evenings">Evenings</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Category
                    </label>
                    <select
                      value={editFormData.category}
                      onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                      className="w-full p-3 border rounded-lg"
                      style={{ color: "black" }}
                    >
                      <option value="Technology">Technology</option>
                      <option value="Arts">Arts</option>
                      <option value="Crafts">Crafts</option>
                      <option value="Education">Education</option>
                      <option value="Lifestyle">Lifestyle</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                  disabled={isUpdating}
                >
                  {isUpdating ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExchangeCard;