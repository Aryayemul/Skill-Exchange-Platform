// export default HomePage;
import React, { useState, useEffect } from "react";
import {
  FiMessageSquare,
  FiUser,
  FiStar,
  FiPlus,
  FiSearch,
  FiSettings,
  FiX,
  FiEdit,
  FiAlertCircle,
  FiLogOut,
  FiVideo,
  FiExternalLink
} from "react-icons/fi";
import ExchangeCard from "../Components/ui/cards/ExchangeCard";
import SkillBadge from "../Components/ui/badges/SkillBadge";
import RatingStars from "../Components/ui/badges/RatingStars";
import PostListingForm from "../Components/ui/forms/PostListingForm";
import { useUser } from "../contexts/UserContext";
import { skillsAPI, requestsAPI, messagesAPI } from "../utils/api";
import { clearAuthData } from "../utils/auth";
import { useNavigate } from "react-router-dom";

// Initial messages for demo purposes
const initialMessages = [
  {
    id: 1,
    senderId: 2,
    receiverId: 1,
    text: "Hi Sarah! I'd love to learn Graphic Design",
    timestamp: "2024-03-05T10:00:00",
  },
  {
    id: 2,
    senderId: 1,
    receiverId: 2,
    text: "Great! When would you like to start?",
    timestamp: "2024-03-05T10:05:00",
  },
];

const SkillsExchange = () => {
  // Get current user from context
  const { currentUser, userId, setCurrentUser } = useUser();
  const navigate = useNavigate();
  
  const [skills, setSkills] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState("All");
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [showMessages, setShowMessages] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [selectedReceiverId, setSelectedReceiverId] = useState(null);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  

  // Fetch skills and users on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch skills from API
        const skillsData = await skillsAPI.getAll();
        setSkills(skillsData);
        
        // Create a proper users array from the skills data
        const uniqueUserIds = [...new Set(skillsData.map(skill => skill.userId))];
        
        // Build a map of users from the skills data
        const userMap = {};
        
        // First pass: collect data from skills
        skillsData.forEach(skill => {
          if (skill.userName && skill.userId && !userMap[skill.userId]) {
            userMap[skill.userId] = {
              id: skill.userId,
              name: skill.userName,
              rating: skill.userRating || 0,
              availability: skill.userAvailability || 'Flexible',
              location: skill.userLocation || 'Unknown',
              bio: 'No bio available',
            };
          }
        });
        
        // Create users array with collected data
        const usersData = uniqueUserIds.map(id => {
          // Use currentUser data if the ID matches
          if (parseInt(userId) === id) {
            return {
              id,
              name: currentUser?.name || 'Current User',
              rating: currentUser?.rating || 0,
              availability: currentUser?.availability || 'Flexible',
              bio: currentUser?.bio || 'No bio available',
              location: currentUser?.location || 'Unknown',
            };
          }
          
          // Use data from our map if available
          if (userMap[id]) {
            return userMap[id];
          }
          
          // Fallback for any missing users
          return {
            id,
            name: `User ${id}`,
            rating: 0,
            availability: 'Flexible',
            bio: 'No bio available',
            location: 'Unknown',
          };
        });
        
        setUsers(usersData);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load skills. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [userId, currentUser]);

  // Fetch conversations list when component mounts
  useEffect(() => {
    const fetchConversations = async () => {
      if (!userId) return;
      
      try {
        const conversationsData = await messagesAPI.getConversations();
        setConversations(conversationsData);
      } catch (error) {
        console.error('Error fetching conversations:', error);
      }
    };
    
    fetchConversations();
    
    // Refresh conversations every 30 seconds
    const intervalId = setInterval(fetchConversations, 30000);
    return () => clearInterval(intervalId);
  }, [userId]);

  // Fetch messages when a receiver is selected
  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedReceiverId) {
        setMessages([]);
        return;
      }
      
      try {
        setIsLoadingMessages(true);
        console.log('Fetching messages for conversation with user:', selectedReceiverId);
        const messagesData = await messagesAPI.getConversation(selectedReceiverId);
        setMessages(messagesData);
      } catch (error) {
        console.error('Error fetching messages:', error);
        // If we get a 400 error, it means users are not connected
        if (error.message && error.message.includes('connection request')) {
          alert('You can only message users who have accepted your connection request');
          setShowMessages(false);
          setSelectedReceiverId(null);
        }
      } finally {
        setIsLoadingMessages(false);
      }
    };
    
    if (selectedReceiverId) {
      fetchMessages();
      
      // Set up polling for new messages when conversation is open
      const intervalId = setInterval(fetchMessages, 5000);
      return () => clearInterval(intervalId);
    }
  }, [selectedReceiverId]);

  // Handle user logout
  const handleLogout = () => {
    // Clear auth data from localStorage
    clearAuthData();
    
    // Clear user from context
    setCurrentUser(null);
    
    
    // Redirect to login page or reload the page
    window.location.href = '/login';
  };


  // Handle edit skill action
  const handleEditSkill = (updatedSkill) => {
    // Update the skill in the local state
    setSkills(prevSkills => 
      prevSkills.map(skill => 
        skill._id === updatedSkill._id ? updatedSkill : skill
      )
    );
  };

  // Update handleAddListing function to use skills API
  const handleAddListing = async (newListing) => {
    try {
      // No need to modify newListing as our form component
      // already sends it to the API and returns the saved skill
      
      // Update local state with the new skill
      setSkills(prevSkills => [...prevSkills, newListing]);
      
    setShowForm(false);
    } catch (error) {
      console.error("Error adding skill:", error);
      // In a real app, you would handle this error in the UI
    }
  };
  
  // Handle sending a message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedReceiverId) return;

    try {
      setIsSendingMessage(true);
      
      console.log('Sending message with data:', { 
        receiverId: selectedReceiverId,
        text: newMessage.trim() 
      });
      
      const response = await messagesAPI.send({
      receiverId: selectedReceiverId,
        text: newMessage.trim()
      });

      console.log('Message sent response:', response);
      
      setMessages((prev) => [...prev, response]);
    setNewMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
      alert("Failed to send message: " + (error.message || "An error occurred while sending your message"));
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Start a conversation with a user
  const handleStartConversation = (userId) => {
    console.log('Starting conversation with user ID:', userId);
    setSelectedReceiverId(userId ? userId.toString() : null); // Ensure it's a string
    setShowMessages(true);
  };

  const handleSkillDelete = async (skillId) => {
    try {
      // In a real app, this would remove the skill from the display
      console.log("Delete skill:", skillId);
      
      // Remove the deleted skill from the state
      setSkills(prevSkills => prevSkills.filter(skill => skill._id !== skillId));
    } catch (error) {
      console.error("Error handling skill deletion:", error);
      alert("Failed to update UI after skill deletion");
    }
  };

  // Filter skills by search term and selected skill category
  const filteredSkills = skills.filter((skill) => {
    const matchesSearch =
      skill.offer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skill.seek.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skill.userName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedSkill === "All" || 
      skill.category === selectedSkill ||
      skill.offer === selectedSkill ||
      skill.seek === selectedSkill;

    return matchesSearch && matchesCategory;
  });

  const currentConversation = messages;

  // Handler to start a video call
  const handleStartCall = (receiverId) => {
    navigate(`/call/${receiverId}`);
  };

  // Handler to navigate to the full chat page
  const handleOpenFullChat = (receiverId) => {
    navigate(`/chat/${receiverId}`);
  };

  // Find the receiver from the users array, ensuring we're using actual names
  const selectedReceiver = users.find((u) => {
    if (!selectedReceiverId) return false;
    // Convert both IDs to strings for comparison
    return u.id?.toString() === selectedReceiverId?.toString();
  });

  // Update return statement
  return (
    <div className="w-full min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="w-full bg-blue-700 text-white shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Welcome To Our Platform</h1>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center bg-white text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <FiPlus className="mr-2" /> Post Exchange
            </button>
            <button
              onClick={() => navigate("/profile")}
              className="p-2 bg-blue-600 hover:bg-blue-800 rounded-full transition-colors"
            >
              <FiUser className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </nav>

      {/* Header */}
      <header className="w-full bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <h2 className="text-lg font-medium text-gray-700">Discover Skills</h2>
          </div>
        </div>
      </header>

      <main className="w-full container mx-auto px-4 py-8">
        <div className="w-full mb-8 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              style={{ color: "black" }}
              type="text"
              placeholder="Search skills..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            style={{ color: "black" }}
            className="p-2 border rounded-lg"
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
          >
            <option value="All">All Categories</option>
            {[...new Set(skills.map(s => s.category).filter(Boolean))].map(
              (category) => (
                <option key={category} value={category}>{category}</option>
              )
            )}
            <option disabled>--- Skills ---</option>
            {[...new Set(skills.flatMap(s => [s.offer, s.seek]))].map(
              (skill) => (
                <option key={skill} value={skill}>{skill}</option>
              )
            )}
          </select>
        </div>

        <div className="w-full">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : error ? (
            <div className="w-full text-center py-8">
              <FiAlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
              <p className="text-red-500">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
              >
                Try Again
              </button>
            </div>
          ) : filteredSkills.length > 0 ? (
            <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSkills.map((skill) => (
                <ExchangeCard
                  key={skill._id}
                  listing={skill}
                  users={users}
                  onMessage={handleStartConversation}
                  currentUserId={userId}
                  onDelete={handleSkillDelete}
                />
              ))}
            </div>
          ) : (
            <div className="w-full flex flex-col items-center justify-center h-full text-gray-600 py-12">
              <FiSearch className="w-full h-16 mb-4" />
              <h3 className="text-xl font-semibold">
                {selectedSkill === "All"
                  ? "No skills available"
                  : `No results found for "${selectedSkill}"`}
              </h3>
              <p className="mt-2">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </main>

      {showForm && (
        <PostListingForm
          onSubmit={handleAddListing}
          onClose={() => setShowForm(false)}
        />
      )}


      {/* Messaging Sidebar */}
      <div
        className={`fixed right-0 top-0 h-screen w-80 bg-white shadow-lg p-4 transform transition-transform duration-300 ease-out ${
          showMessages ? "translate-x-0" : "translate-x-full"
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{ zIndex: 1000 }}
      >
        <div style={{color:"black"}} className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">
            {selectedReceiverId ? selectedReceiver?.name || "Chat" : "Messages"}
          </h3>
          <div className="flex items-center space-x-2">
            {selectedReceiverId ? (
              <>
                <button 
                  onClick={() => handleStartCall(selectedReceiverId)}
                  className="text-gray-600 hover:text-green-600"
                  title="Start Video Call"
                >
                  <FiVideo className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => handleOpenFullChat(selectedReceiverId)}
                  className="text-gray-600 hover:text-blue-600"
                  title="Open Full Chat"
                >
                  <FiExternalLink className="w-5 h-5" />
                </button>
              </>
            ) : null}
          <button
            onClick={() => {
              setShowMessages(false);
              setSelectedReceiverId(null);
            }}
          >
            <FiX className="text-gray-600 hover:text-gray-800 cursor-pointer" />
          </button>
          </div>
        </div>

        {selectedReceiverId ? (
          /* Active conversation */
          <>
        <div className="space-y-4 h-[calc(100vh-160px)] overflow-y-auto">
              {isLoadingMessages ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin h-6 w-6 border-2 border-blue-500 rounded-full border-t-transparent"></div>
                </div>
              ) : currentConversation.length > 0 ? (
                currentConversation.map((message) => {
                  // Convert IDs to strings for comparison
                  const messageSenderId = message.sender?.toString() || message.senderId?.toString();
                  const currentUserId = userId?.toString();
                  const isFromCurrentUser = messageSenderId === currentUserId;
                  
                  return (
                    <div
                      key={message._id}
              className={`p-3 rounded-lg ${
                        isFromCurrentUser
                  ? "bg-blue-50 ml-4"
                  : "bg-gray-50 mr-4"
              }`}
            >
                      <p className="text-gray-800">{message.content || message.text}</p>
              <p className="text-sm text-gray-500 mt-1">
                        {new Date(message.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No messages yet</p>
                  <p className="text-sm mt-1">Start a conversation!</p>
                </div>
              )}
        </div>

        <div className="mt-4 flex">
          <input
            type="text"
            placeholder="Type a message..."
            className="flex-1 p-2 border rounded-l-lg text-black"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && !isSendingMessage && handleSendMessage()}
                disabled={!selectedReceiverId || isSendingMessage}
          />
          <button
            onClick={handleSendMessage}
            className="bg-blue-600 text-white px-4 py-2 rounded-r-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                disabled={!selectedReceiverId || !newMessage.trim() || isSendingMessage}
              >
                {isSendingMessage ? (
                  <div className="w-6 h-5 flex items-center justify-center">
                    <div className="animate-spin h-4 w-4 border-2 border-white rounded-full border-t-transparent"></div>
                  </div>
                ) : (
                  "Send"
                )}
          </button>
        </div>
          </>
        ) : (
          /* Show conversation list when no specific conversation is selected */
          <div className="h-[calc(100vh-80px)] overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No conversations yet</p>
                <p className="text-sm mt-1">Connect with users to start chatting!</p>
              </div>
            ) : (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-500 mb-2">Recent conversations</h4>
                {conversations.map((convo) => (
                  <div 
                    key={convo._id || convo.userId}
                    className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      console.log('Selected conversation with user:', convo._id || convo.userId);
                      setSelectedReceiverId((convo._id || convo.userId).toString());
                    }}
                  >
                    <div className="flex justify-between">
                      <span className="font-medium">{convo.name}</span>
                      {convo.unreadCount > 0 && (
                        <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                          {convo.unreadCount}
                        </span>
                      )}
                    </div>
                    {convo.lastMessage && (
                      <p className="text-sm text-gray-500 truncate mt-1">
                        {convo.lastMessage.text || convo.lastMessage.content}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {convo.lastMessage && new Date(convo.lastMessage.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillsExchange;
