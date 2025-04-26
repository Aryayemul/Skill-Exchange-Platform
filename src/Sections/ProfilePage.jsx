import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiEdit3, 
  FiPlus, 
  FiLogOut, 
  FiUser, 
  FiMapPin, 
  FiMail, 
  FiCalendar, 
  FiClock, 
  FiCheckCircle, 
  FiSend,
  FiTrendingUp,
  FiBell,
  FiBook,
  FiX,
  FiMessageSquare
} from 'react-icons/fi';
import { useUser } from '../contexts/UserContext';
import { skillsAPI, requestsAPI } from '../utils/api';
import RatingStars from '../Components/ui/badges/RatingStars';
import SkillBadge from '../Components/ui/badges/SkillBadge';
import { clearAuthData } from "../utils/auth";
import { authAPI } from '../utils/api';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { currentUser, userId, setCurrentUser } = useUser();
  
  const [isLoading, setIsLoading] = useState(true);
  const [skills, setSkills] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingSkill, setIsEditingSkill] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [error, setError] = useState(null);
  const [editFormData, setEditFormData] = useState({
    offer: '',
    seek: '',
    description: '',
    proficiency: 'Intermediate',
    availability: 'Flexible',
    category: 'Other',
    
  });
  
  // Form state for profile editing
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    location: '',
    bio: '',
    availability: '',
  });
  
  // Initialize profile form with user data when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name || '',
        email: currentUser.email || '',
        location: currentUser.location || '',
        bio: currentUser.bio || '',
        availability: currentUser.availability || 'Flexible',

      });
    }
  }, [currentUser]);
  
  // Fetch user skills and requests
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch skills
        const skillsData = await skillsAPI.getAll();
        
        // Filter skills to only show current user's skills
        const userSkills = currentUser?.name 
          ? skillsData.filter(skill => skill.userName === currentUser.name)
          : skillsData.filter(skill => String(skill.userId) === String(userId));
        
        setSkills(userSkills);
        
        // Fetch all received requests
        const receivedReqs = await requestsAPI.getReceived();
        setReceivedRequests(receivedReqs || []);
        
        // Extract pending requests for notification count
        const pendingReceivedReqs = receivedReqs.filter(req => req.status === 'pending');
        setPendingRequests(pendingReceivedReqs);
        
        // Fetch sent requests
        const sentReqs = await requestsAPI.getSent();
        setSentRequests(sentReqs || []);
        
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError('Failed to load profile data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUserData();
  }, [userId, currentUser]);
  
  const handleLogout = () => {
    clearAuthData();
    navigate('/login');
  };
  
  const handleUpdateRequestStatus = async (requestId, status) => {
    try {
      setIsLoading(true);
      await requestsAPI.updateStatus(requestId, status);
      
      // Update the received requests in local state
      setReceivedRequests(prevRequests => 
        prevRequests.map(req => 
          req._id === requestId ? { ...req, status } : req
        )
      );
      
      // Update pending requests (for notification count)
      setPendingRequests(prevRequests => 
        prevRequests.filter(req => req._id !== requestId)
      );
      
      // Show success message
      alert(`Request ${status === 'approved' ? 'accepted' : 'declined'} successfully.`);
      setIsLoading(false);
    } catch (error) {
      console.error(`Error ${status === 'approved' ? 'accepting' : 'declining'} request:`, error);
      alert('An error occurred. Please try again.');
      setIsLoading(false);
    }
  };
  
  const handleEditSkill = (skill) => {
    setSelectedSkill(skill);
    setEditFormData({
      offer: skill.offer,
      seek: skill.seek,
      description: skill.description,
      proficiency: skill.proficiency || 'Intermediate',
      availability: skill.availability || 'Flexible',
      category: skill.category || 'Other'
    });
    setIsEditingSkill(true);
  };
  
  const handleEditFormSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      
      // Update the skill using the API
      const updatedSkill = await skillsAPI.update(selectedSkill._id, editFormData);
      
      // Update local state
      setSkills(prevSkills => prevSkills.map(skill => 
        skill._id === selectedSkill._id ? updatedSkill : skill
      ));
      
      // Close the form
      setIsEditingSkill(false);
      
      // Show success message
      alert("Skill updated successfully!");
    } catch (error) {
      console.error("Error updating skill:", error);
      alert("Failed to update skill: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);
      
      // Call the API to update the user profile
      const updatedProfile = await authAPI.updateProfile(profileForm);
      
      // Update the user context with the updated profile
      setCurrentUser(updatedProfile);
      
      setIsEditingProfile(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) {
      return 'N/A';
    }
  
    const date = new Date(dateString);
  
    if (isNaN(date)) return 'Invalid Date';
  
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  // Calculate total skill exchanges
  const completedExchanges = sentRequests.filter(req => req.status === 'approved').length;
  
  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header with profile summary */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center flex-shrink-0 mr-4">
                {currentUser?.profileImage ? (
                  <img
                    src={currentUser.profileImage}
                    alt={`${currentUser.name}'s profile`}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <FiUser className="w-10 h-10 text-blue-500" />
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{currentUser?.name || 'User'}</h1>
                <div className="flex items-center mt-1">
                  <FiMapPin className="mr-1" />
                  <span className="text-blue-100">{currentUser?.location || 'No location set'}</span>
                </div>
                <div className="mt-2 flex items-center">
                  <RatingStars rating={currentUser?.rating || 0} />
                  <span className="ml-2 text-blue-100">({currentUser?.rating || 0}/5)</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3">
              <button
                onClick={() => setIsEditingProfile(true)}
                className="flex items-center bg-white text-blue-700 px-4 py-2 rounded-md hover:bg-blue-50 transition duration-150 w-full sm:w-auto justify-center"
              >
                <FiEdit3 className="mr-2" />
                Edit Profile
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center border border-white text-white px-4 py-2 rounded-md hover:bg-white hover:bg-opacity-10 transition duration-150 w-full sm:w-auto justify-center"
              >
                <FiLogOut className="mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
          </div>
  
      {/* Stats bar */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-200">
            <div className="p-4 text-center">
              <p className="text-gray-500 text-sm">Skills Listed</p>
              <p className="text-2xl font-bold text-gray-800">{skills.length}</p>
            </div>
            <div className="p-4 text-center">
              <p className="text-gray-500 text-sm">Completed Exchanges</p>
              <p className="text-2xl font-bold text-gray-800">{completedExchanges}</p>
            </div>
            <div className="p-4 text-center">
              <p className="text-gray-500 text-sm">Pending Requests</p>
              <p className="text-2xl font-bold text-gray-800">{pendingRequests.length}</p>
            </div>
            <div className="p-4 text-center">
              <p className="text-gray-500 text-sm">Member Since</p>
              <p className="text-md font-semibold text-gray-800">
                <span>{formatDate(currentUser?.createdAt) || 'N/A'}</span>
                
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="space-x-4 border-b border-gray-200">
          <nav className="sm:space-x-1 flex -mb-px">
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-2 px-6 font-medium text-sm border-b-2 ${
                activeTab === 'profile' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FiUser className="inline mr-2" />
              Profile
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`py-4 px-6 font-medium text-sm border-b-2 ${
                activeTab === 'skills' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FiBook className="inline mr-2" />
              Skills
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`py-4 px-6 font-medium text-sm border-b-2 relative ${
                activeTab === 'requests' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FiBell className="inline mr-2" />
              Requests
              {pendingRequests.length > 0 && (
                <span className="absolute top-3 right-3 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {pendingRequests.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`py-4 px-6 font-medium text-sm border-b-2 ${
                activeTab === 'activity' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FiTrendingUp className="inline mr-2" />
              Activity
            </button>
          </nav>
        </div>
        
        <div className="mt-6">
          {/* Profile Tab Content */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-lg shadow p-6">
              {isEditingProfile ? (
                <form onSubmit={handleProfileSubmit}>
                  <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                      <input
                        type="text"
                        value={profileForm.location}
                        onChange={(e) => setProfileForm({...profileForm, location: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
                      <select
                        value={profileForm.availability}
                        onChange={(e) => setProfileForm({...profileForm, availability: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="Weekdays">Weekdays</option>
                        <option value="Weekends">Weekends</option>
                        <option value="Evenings">Evenings</option>
                        <option value="Flexible">Flexible</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                      <textarea
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm({...profileForm, bio: e.target.value})}
                        rows="4"
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      ></textarea>
                    </div>
                  </div>
                  <div className="mt-6 flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Personal Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border-b pb-3">
                      <p className="text-sm text-gray-500">Name</p>
                      <p className="text-gray-900 flex items-center mt-1">
                        <FiUser className="mr-2 text-gray-400" />
                        {currentUser?.name || 'Not set'}
                      </p>
                    </div>
                    <div className="border-b pb-3">
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-gray-900 flex items-center mt-1">
                        <FiMail className="mr-2 text-gray-400" />
                        {currentUser?.email || 'Not set'}
                      </p>
                    </div>
                    <div className="border-b pb-3">
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="text-gray-900 flex items-center mt-1">
                        <FiMapPin className="mr-2 text-gray-400" />
                        {currentUser?.location || 'Not set'}
                      </p>
                    </div>
                    <div className="border-b pb-3">
                      <p className="text-sm text-gray-500">Availability</p>
                      <p className="text-gray-900 flex items-center mt-1">
                        <FiClock className="mr-2 text-gray-400" />
                        {currentUser?.availability || 'Flexible'}
                      </p>
                    </div>
                    <div className="md:col-span-2 border-b pb-3">
                      <p className="text-sm text-gray-500">Bio</p>
                      <p className="text-gray-900 mt-1">
                        {currentUser?.bio || 'No bio provided'}
                      </p>
                    </div>
                    <div className="border-b pb-3">
                      <p className="text-sm text-gray-500">Member Since</p>
                      <p className="text-gray-900 flex items-center mt-1">
                        <FiCalendar className="mr-2 text-gray-400" />
                        {formatDate(currentUser?.createdAt)}
                      </p>
                    </div>
                    <div className="border-b pb-3">
                      <p className="text-sm text-gray-500">Rating</p>
                      <div className="text-gray-900 flex items-center mt-1">
                        <RatingStars rating={currentUser?.rating || 0} />
                        <span className="ml-2">({currentUser?.rating || 0}/5)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* Skills Tab Content */}
          {activeTab === 'skills' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Your Skills</h2>
                <button
                  onClick={() => navigate('/homepage')}
                  className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  <FiPlus className="mr-2" />
                  Add New Skill
                </button>
              </div>
              
              {skills.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {skills.map(skill => (
                    <div key={skill._id} className="bg-white shadow rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-lg text-gray-900">{skill.offer}</h3>
                          <div className="flex mt-1">
                            <SkillBadge skill={skill.offer} type="offer" />
                            <span className="mx-2 text-gray-400">→</span>
                            <SkillBadge skill={skill.seek} type="seek" />
                          </div>
                        </div>
                        <button 
                          onClick={() => handleEditSkill(skill)}
                          className="text-gray-400 hover:text-blue-600"
                        >
                          <FiEdit3 className="w-5 h-5" />
                        </button>
                      </div>
                      <p className="mt-3 text-gray-600">{skill.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          Proficiency: {skill.proficiency}
                        </span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          {skill.status || 'Active'}
                        </span>
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                          {skill.availability || currentUser?.availability || 'Flexible'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white shadow rounded-lg p-8 text-center">
                  <FiBook className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-lg font-medium text-gray-900">No skills listed yet</h3>
                  <p className="mt-1 text-gray-500">Share your expertise with others by posting your skills.</p>
                  <div className="mt-6">
                    <button
                      onClick={() => navigate('/homepage')}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <FiPlus className="mr-2 -ml-1 h-5 w-5" />
                      Post Your First Skill
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* Requests Tab Content */}
          {activeTab === 'requests' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Request Management</h2>
              
              {/* Pending Requests Section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <FiBell className="mr-2 text-yellow-500" />
                  Pending Approval
                </h3>
                {pendingRequests.length > 0 ? (
                  <div className="space-y-4">
                    {pendingRequests.map(request => (
                      <div key={request._id} className="bg-white shadow rounded-lg p-4 border-l-4 border-yellow-400">
                        <div className="flex justify-between">
                          <div>
                            <p className="font-medium text-gray-900">
                              {request.senderId?.name || 'Someone'} would like to connect
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              For skill: {request.skillId?.offer || 'Unknown Skill'}
                            </p>
                            <p className="mt-2 text-gray-700">{request.message}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              Requested on {formatDate(request.createdAt)}
                            </p>
                          </div>
                          <div className="flex flex-col space-y-2">
                            <button
                              onClick={() => handleUpdateRequestStatus(request._id, 'approved')}
                              className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 flex items-center"
                            >
                              <FiCheckCircle className="mr-1" />
                              Accept
                            </button>
                            <button
                              onClick={() => handleUpdateRequestStatus(request._id, 'declined')}
                              className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 flex items-center"
                            >
                              <FiX className="mr-1" />
                              Decline
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white shadow rounded-lg p-6 text-center">
                    <p className="text-gray-500">You don't have any pending requests to approve.</p>
                  </div>
                )}
              </div>
              
              {/* All Received Requests Section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <FiBell className="mr-2 text-blue-500" />
                  All Received Requests
                </h3>
                {receivedRequests.length > 0 ? (
                  <div className="space-y-4">
                    {receivedRequests.map(request => (
                      <div key={request._id} className={`bg-white shadow rounded-lg p-4 border-l-4 ${
                        request.status === 'approved' ? 'border-green-400' : 
                        request.status === 'declined' ? 'border-red-400' : 
                        'border-yellow-400'
                      }`}>
                        <div className="flex justify-between">
                          <div>
                            <p className="font-medium text-gray-900">
                              Request from {request.senderId?.name || 'Someone'}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              For skill: {request.skillId?.offer || 'Unknown Skill'}
                            </p>
                            <p className="mt-2 text-gray-700">{request.message}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              Requested on {formatDate(request.createdAt)}
                            </p>
                          </div>
                          <div>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              request.status === 'approved' ? 'bg-green-100 text-green-800' : 
                              request.status === 'declined' ? 'bg-red-100 text-red-800' : 
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {request.status === 'approved' ? 'Approved' : 
                               request.status === 'declined' ? 'Declined' : 'Pending'}
                            </span>
                            
                            {request.status === 'approved' && (
                              <button
                                onClick={() => navigate(`/chat/${request.senderId._id || request.senderId}`)}
                                className="mt-3 block px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 flex items-center"
                              >
                                <FiMessageSquare className="mr-1" />
                                Chat
                              </button>
                            )}
                            
                            {request.status === 'pending' && (
                              <div className="flex flex-col space-y-2 mt-2">
                                <button
                                  onClick={() => handleUpdateRequestStatus(request._id, 'approved')}
                                  className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 flex items-center"
                                >
                                  <FiCheckCircle className="mr-1" />
                                  Accept
                                </button>
                                <button
                                  onClick={() => handleUpdateRequestStatus(request._id, 'declined')}
                                  className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 flex items-center"
                                >
                                  <FiX className="mr-1" />
                                  Decline
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white shadow rounded-lg p-6 text-center">
                    <p className="text-gray-500">You haven't received any requests yet.</p>
                  </div>
                )}
              </div>
              
              {/* Sent Requests Section */}
              <div>
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <FiSend className="mr-2 text-blue-500" /> 
                  Sent Requests
                </h3>
                {sentRequests.length > 0 ? (
                  <div className="space-y-4">
                    {sentRequests.map(request => (
                      <div key={request._id} className="bg-white shadow rounded-lg p-4 border-l-4 border-blue-400">
                        <div>
                          <div className="flex justify-between">
                            <p className="font-medium text-gray-900">
                              Request to {request.receiverId?.name || 'Someone'}
                            </p>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              request.status === 'approved' ? 'bg-green-100 text-green-800' : 
                              request.status === 'declined' ? 'bg-red-100 text-red-800' : 
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {request.status === 'approved' ? 'Approved' : 
                               request.status === 'declined' ? 'Declined' : 'Pending'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            For skill: {request.skillId?.offer || 'Unknown Skill'}
                          </p>
                          <p className="mt-2 text-gray-700">{request.message}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            Sent on {formatDate(request.createdAt)}
                          </p>
                          {request.status === 'approved' && (
                            <button
                              onClick={() => navigate(`/chat/${request.receiverId._id || request.receiverId}`)}
                              className="mt-3 px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 inline-flex items-center"
                            >
                              <FiMessageSquare className="mr-1" />
                              Start Chat
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white shadow rounded-lg p-6 text-center">
                    <p className="text-gray-500">You haven't sent any requests yet.</p>
                    <button
                      onClick={() => navigate('/homepage')}
                      className="mt-3 inline-flex items-center text-blue-600 hover:text-blue-800"
                    >
                      <FiSend className="mr-1" />
                      Find skills to exchange
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Activity Tab Content */}
          {activeTab === 'activity' && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
              <div className="text-center py-8">
                <FiTrendingUp className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">Activity tracking coming soon</h3>
                <p className="mt-1 text-gray-500">
                  We're working on a feature to track your skill exchanges and activity.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Skill Edit Form Modal */}
      {isEditingSkill && selectedSkill && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-lg mx-4 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Edit Skill Exchange</h3>
              <button
                onClick={() => setIsEditingSkill(false)}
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
                  disabled={isLoading}
                >
                  {isLoading ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    );
  };

export default ProfilePage; 