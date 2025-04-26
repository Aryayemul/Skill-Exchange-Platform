import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSend, FiPhone, FiVideo, FiMoreVertical, FiUser, FiSearch, FiUserCheck, FiMessageSquare } from 'react-icons/fi';
import { useUser } from '../contexts/UserContext';
import { messagesAPI, requestsAPI } from '../utils/api';

const ChatPage = () => {
  const { userId: chatPartnerId } = useParams();
  const { currentUser, userId: currentUserId } = useUser();
  const navigate = useNavigate();
  
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [showConnectedUsers, setShowConnectedUsers] = useState(false);

  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);

  // Check for window flag to show requests view on load
  useEffect(() => {
    if (window.openRequestsView) {
      // Instead of showing requests in this component, navigate to the dedicated requests page
      navigate('/requests');
      // Reset the flag
      window.openRequestsView = false;
    }
  }, [navigate]);

  // Fetch conversations on mount
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('Fetching conversations...');
        const response = await messagesAPI.getConversations();
        console.log('Conversations API response:', response);
        setConversations(response || []);
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching conversations:', err);
        setError('Failed to load conversations: ' + err.message);
        setIsLoading(false);
      }
    };

    fetchConversations();
  }, []);

  // Fetch connected users
  const fetchConnectedUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('Fetching connected users...');
      // Get sent requests that are approved
      const sentRequests = await requestsAPI.getSent();
      console.log('Sent requests API response:', sentRequests);
      const approvedSent = sentRequests.filter(req => req.status === 'approved');
      
      // Get received requests that are approved
      const receivedRequests = await requestsAPI.getReceived();
      console.log('Received requests API response:', receivedRequests);
      const approvedReceived = receivedRequests.filter(req => req.status === 'approved');
      
      // Extract unique user information from both request types
      const sentUsers = approvedSent.map(req => {
        // Add null checks for receiverId
        if (!req.receiverId) {
          console.log('Warning: Missing receiverId in request', req);
          return null;
        }
        
        const userId = req.receiverId._id || req.receiverId;
        const skillName = req.skillId && req.skillId.offer 
          ? req.skillId.offer 
          : 'Skill Exchange';
          
        return {
          userId: userId,
          userName: req.receiverId.name || 'Unknown User',
          userLocation: req.receiverId.location || 'Unknown Location',
          skillName: skillName
        };
      }).filter(user => user !== null); // Remove any null entries
      
      const receivedUsers = approvedReceived.map(req => {
        // Add null checks for senderId
        if (!req.senderId) {
          console.log('Warning: Missing senderId in request', req);
          return null;
        }
        
        const userId = req.senderId._id || req.senderId;
        const skillName = req.skillId && req.skillId.offer 
          ? req.skillId.offer 
          : 'Skill Exchange';
          
        return {
          userId: userId,
          userName: req.senderId.name || 'Unknown User',
          userLocation: req.senderId.location || 'Unknown Location',
          skillName: skillName
        };
      }).filter(user => user !== null); // Remove any null entries
      
      // Combine and remove duplicates
      const allConnectedUsers = [...sentUsers, ...receivedUsers];
      console.log('Connected users (pre-dedupe):', allConnectedUsers);
      
      const uniqueUsers = [];
      const seenIds = new Set();
      
      allConnectedUsers.forEach(user => {
        const userId = typeof user.userId === 'object' ? user.userId._id : user.userId;
        if (!seenIds.has(userId)) {
          seenIds.add(userId);
          uniqueUsers.push(user);
        }
      });
      
      console.log('Final connected users:', uniqueUsers);
      setConnectedUsers(uniqueUsers);
      setIsLoading(false);
    } catch (err) {
      console.error('Error fetching connected users:', err);
      setError('Failed to load connected users: ' + err.message);
      setIsLoading(false);
    }
  };

  // Initial fetch of connected users
  useEffect(() => {
    fetchConnectedUsers();
  }, []);

  // If chatPartnerId is provided in URL, select that conversation
  useEffect(() => {
    if (chatPartnerId && conversations.length > 0) {
      const conversation = conversations.find(c => String(c.userId) === String(chatPartnerId));
      if (conversation) {
        setSelectedConversation(conversation);
      } else {
        // If conversation doesn't exist but is a connected user, create a new conversation object
        const connectedUser = connectedUsers.find(u => String(u.userId) === String(chatPartnerId) 
                                                  || (u.userId._id && String(u.userId._id) === String(chatPartnerId)));
        if (connectedUser) {
          const newConversation = {
            userId: typeof connectedUser.userId === 'object' ? connectedUser.userId._id : connectedUser.userId,
            userName: connectedUser.userName,
            lastMessage: 'Start a conversation',
            updatedAt: new Date().toISOString()
          };
          setSelectedConversation(newConversation);
        }
      }
    }
  }, [chatPartnerId, conversations, connectedUsers]);

  // Fetch messages when conversation is selected
  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedConversation) return;
      
      try {
        setIsLoading(true);
        setError(null);
        console.log('Fetching messages for conversation:', selectedConversation);
        const response = await messagesAPI.getConversation(selectedConversation.userId);
        console.log('Messages API response:', response);
        setMessages(response || []);
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching messages:', err);
        if (err.message.includes('connection request')) {
          setError('You can only view messages with users who have accepted your connection request');
        } else {
          setError('Failed to load messages: ' + err.message);
        }
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, [selectedConversation]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Focus on message input when conversation changes
  useEffect(() => {
    if (messageInputRef.current && selectedConversation) {
      messageInputRef.current.focus();
    }
  }, [selectedConversation]);

  // Filter conversations by search term
  const filteredConversations = conversations.filter(conversation => 
    conversation.userName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter connected users by search term
  const filteredConnectedUsers = connectedUsers.filter(user => 
    user.userName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;
    
    const messageData = {
      receiverId: selectedConversation.userId,
      text: newMessage
    };
    
    try {
      // Optimistically update UI
      const tempMessage = {
        id: Date.now().toString(),
        senderId: currentUserId,
        receiverId: selectedConversation.userId,
        text: newMessage,
        createdAt: new Date().toISOString(),
        isSending: true
      };
      
      setMessages(prev => [...prev, tempMessage]);
      setNewMessage('');
      
      // Send message to API
      const sentMessage = await messagesAPI.send(messageData);
      
      // Update the message in state with the server response
      setMessages(prev => prev.map(msg => 
        msg.id === tempMessage.id ? { ...sentMessage, isSending: false } : msg
      ));
      
      // Update conversation list
      setConversations(prev => {
        const existingConversation = prev.find(c => String(c.userId) === String(selectedConversation.userId));
        if (existingConversation) {
          // Update existing conversation
          return prev.map(c => 
            String(c.userId) === String(selectedConversation.userId) 
              ? { ...c, lastMessage: newMessage, updatedAt: new Date().toISOString() } 
              : c
          ).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        } else {
          // Add new conversation
          const newConversation = {
            userId: selectedConversation.userId,
            userName: selectedConversation.userName,
            lastMessage: newMessage,
            updatedAt: new Date().toISOString()
          };
          return [newConversation, ...prev];
        }
      });
    } catch (err) {
      console.error('Error sending message:', err);
      // Mark the message as failed
      setMessages(prev => prev.map(msg => 
        msg.id === tempMessage.id ? { ...msg, isSending: false, isError: true } : msg
      ));
      
      // Show specific error message based on the error
      if (err.message.includes('connection request')) {
        alert('You can only message users who have accepted your connection request.');
      } else {
        alert('Failed to send message: ' + err.message);
      }
    }
  };

  const handleConversationSelect = (conversation) => {
    setSelectedConversation(conversation);
    // Update URL for bookmarking/sharing
    navigate(`/chat/${conversation.userId}`);
  };

  const handleConnectedUserSelect = (user) => {
    const userId = typeof user.userId === 'object' ? user.userId._id : user.userId;
    const newConversation = {
      userId: userId,
      userName: user.userName,
      lastMessage: 'Start a conversation',
      updatedAt: new Date().toISOString()
    };
    setSelectedConversation(newConversation);
    // Update URL for bookmarking/sharing
    navigate(`/chat/${userId}`);
    setShowConnectedUsers(false);
  };

  const handleStartCall = () => {
    if (selectedConversation) {
      navigate(`/call/${selectedConversation.userId}`);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  // Demo/placeholder data if API returns empty
  useEffect(() => {
    // Only add demo data if we're not currently loading and the backend returned empty arrays
    if (conversations.length === 0 && !isLoading && !error) {
      // Create some demo conversations if none exist after API call
      console.log('Adding demo conversations since no real data was found');
      const demoUsers = [
        { userId: '1', userName: 'Sarah Johnson', lastMessage: 'I can help you with graphic design', updatedAt: new Date().toISOString() },
        { userId: '2', userName: 'Michael Chen', lastMessage: 'When are you available for our JavaScript lesson?', updatedAt: new Date(Date.now() - 3600000).toISOString() },
        { userId: '3', userName: 'Emma Wilson', lastMessage: 'Thanks for the photography tips!', updatedAt: new Date(Date.now() - 86400000).toISOString() }
      ];
      setConversations(demoUsers);
    }

    // Create some demo messages if selected but empty
    if (selectedConversation && messages.length === 0 && !isLoading && !error) {
      // Only add demo messages if we've loaded from the API and still have empty data
      console.log('Adding demo messages since no real messages were found');
      const now = new Date();
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      
      const demoMessages = [
        { _id: '1', senderId: selectedConversation.userId, receiverId: currentUserId, text: 'Hi there! I saw your skill posting.', createdAt: yesterday.toISOString(), read: true },
        { _id: '2', senderId: currentUserId, receiverId: selectedConversation.userId, text: 'Thanks for reaching out! What can I help you with?', createdAt: yesterday.toISOString(), read: true },
        { _id: '3', senderId: selectedConversation.userId, receiverId: currentUserId, text: 'I was hoping we could arrange a time to exchange skills.', createdAt: now.toISOString(), read: true },
      ];
      setMessages(demoMessages);
    }
  }, [selectedConversation, conversations, isLoading, currentUserId, messages.length, error]);
  
    return (
    <div className="flex h-screen bg-gray-100">
      {/* Left sidebar - Conversations */}
      <div className="w-1/3 border-r border-gray-200 bg-white overflow-hidden flex flex-col">
        <div className="p-3 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Messages</h2>
            <div className="flex space-x-2">
              <button 
                onClick={() => navigate('/requests')}
                className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
              >
                <FiUserCheck className="mr-1" />
                Requests
              </button>
              <button 
                onClick={() => setShowConnectedUsers(!showConnectedUsers)}
                className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
              >
                <FiUserCheck className="mr-1" />
                {showConnectedUsers ? 'Show Conversations' : 'New Chat'}
              </button>
            </div>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
        </div>
  
        <div className="overflow-y-auto flex-1">
          {isLoading ? (
            <div className="flex justify-center items-center h-24">
              <span className="text-gray-500">Loading...</span>
            </div>
          ) : error ? (
            <div className="text-red-500 p-3">{error}</div>
          ) : showConnectedUsers ? (
            // Connected users list
            <>
              <div className="px-3 py-2 bg-blue-50 border-b border-blue-100">
                <h3 className="text-sm font-medium text-blue-800">Connected Users</h3>
                <p className="text-xs text-blue-600">Start a new conversation</p>
              </div>
              {filteredConnectedUsers.length > 0 ? (
                filteredConnectedUsers.map(user => (
                  <div
                    key={typeof user.userId === 'object' ? user.userId._id : user.userId}
                    className="p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100"
                    onClick={() => handleConnectedUserSelect(user)}
                  >
                    <div className="flex items-start">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <FiUser className="text-blue-500" />
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="flex items-baseline">
                          <h3 className="font-medium text-gray-900">{user.userName}</h3>
                          <span className="ml-2 text-xs text-gray-500">{user.userLocation}</span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1 truncate">{user.skillName}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-3 text-center text-gray-500">
                  <p>No connected users found.</p>
                  <p className="text-sm mt-1">Send skill requests to connect with users.</p>
                </div>
              )}
            </>
          ) : (
            // Conversations list
            filteredConversations.length > 0 ? (
              filteredConversations.map(conversation => (
                <div
                  key={conversation.userId}
                  className={`p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 ${
                    selectedConversation && selectedConversation.userId === conversation.userId ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => handleConversationSelect(conversation)}
                >
                  <div className="flex items-start">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <FiUser className="text-blue-500" />
                    </div>
                    <div className="ml-3 flex-1">
                      <div className="flex items-baseline justify-between">
                        <h3 className="font-medium text-gray-900">{conversation.userName}</h3>
                        <span className="text-xs text-gray-500">
                          {formatDate(conversation.updatedAt)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1 truncate">{conversation.lastMessage}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-3 text-center text-gray-500">
                <p>No conversations yet</p>
                <p className="text-sm mt-1">
                  <button 
                    onClick={() => setShowConnectedUsers(true)}
                    className="text-blue-600 hover:underline"
                  >
                    Start a new chat
                  </button> with your connected users
                </p>
              </div>
            )
          )}
        </div>
      </div>

      {/* Right area - Selected conversation */}
      <div className="w-2/3 flex flex-col">
        {selectedConversation ? (
          <>
            {/* Header */}
            <div className="border-b border-gray-200 p-3 bg-white flex items-center justify-between">
              <div className="flex items-center">
                <button 
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden p-1 rounded-full hover:bg-gray-200 mr-2"
                >
                  <FiArrowLeft />
                </button>
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <FiUser className="text-blue-500" />
                </div>
                <div className="ml-3">
                  <h3 className="font-medium">{selectedConversation.userName}</h3>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={handleStartCall}
                  className="p-2 rounded-full hover:bg-gray-100"
                  title="Start video call"
                >
                  <FiVideo className="text-gray-600" />
                </button>
                <button 
                  onClick={handleStartCall}
                  className="p-2 rounded-full hover:bg-gray-100"
                  title="Start voice call"
                >
                  <FiPhone className="text-gray-600" />
                </button>
                <button 
                  className="p-2 rounded-full hover:bg-gray-100"
                  title="More options"
                >
                  <FiMoreVertical className="text-gray-600" />
                </button>
              </div>
            </div>
            
            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              {isLoading ? (
                <div className="flex justify-center items-center h-24">
                  <span className="text-gray-500">Loading messages...</span>
                </div>
              ) : messages.length > 0 ? (
                messages.map((message, index) => {
                  const isCurrentUser = String(message.senderId) === String(currentUserId);
                  const showDate = index === 0 || 
                    formatDate(message.createdAt) !== formatDate(messages[index - 1].createdAt);
                  
                  return (
                    <React.Fragment key={message._id || message.id}>
                      {showDate && (
                        <div className="text-center my-4">
                          <span className="bg-gray-200 text-gray-600 text-xs py-1 px-2 rounded-full">
                            {formatDate(message.createdAt)}
                          </span>
                        </div>
                      )}
                      <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} mb-4`}>
                        <div className={`max-w-3/4 ${isCurrentUser ? 'bg-blue-600 text-white' : 'bg-white'} rounded-lg px-4 py-2 shadow`}>
                          <p>{message.text}</p>
                          <div className={`text-xs mt-1 flex items-center justify-end ${isCurrentUser ? 'text-blue-200' : 'text-gray-500'}`}>
                            {formatTime(message.createdAt)}
                            {isCurrentUser && (
                              <span className="ml-1">
                                {message.isSending ? '•••' : message.read ? '✓✓' : '✓'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })
              ) : (
                <div className="text-center py-10">
                  <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                    <FiMessageSquare className="text-blue-500 text-xl" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-1">Start a conversation</h3>
                  <p className="text-gray-500 max-w-xs mx-auto">
                    Send your first message to {selectedConversation.userName}
                  </p>
                </div>
              )}
              <div ref={messagesEndRef} />
        </div>
  
            {/* Message input */}
            <div className="p-3 bg-white border-t border-gray-200">
              <div className="flex items-center">
          <input 
                  type="text"
                  placeholder="Type a message..."
                  className="flex-1 border border-gray-300 rounded-l-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  ref={messageInputRef}
                />
                <button
                  className="bg-blue-600 text-white rounded-r-lg py-2 px-4 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onClick={handleSendMessage}
                >
                  <FiSend />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center p-6">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <FiMessageSquare className="text-blue-500 text-xl" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">Your Messages</h3>
              <p className="text-gray-500 mb-4 max-w-md">
                Select a conversation or start a new chat with one of your connections.
              </p>
              <div className="flex space-x-3 justify-center">
                <button
                  onClick={() => setShowConnectedUsers(true)}
                  className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Start a new chat
                </button>
                <button
                  onClick={() => navigate('/requests')}
                  className="bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  View requests
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    );
  };

export default ChatPage;