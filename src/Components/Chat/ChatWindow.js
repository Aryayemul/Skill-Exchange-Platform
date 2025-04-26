import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import './ChatWindow.css';

const ChatWindow = () => {
  const { 
    conversations, 
    messages, 
    activeConversation, 
    loading, 
    setActiveChat, 
    sendMessage, 
    sendTypingStatus,
    isUserOnline,
    isUserTyping,
    fetchConversations
  } = useChat();
  
  const { currentUser } = useAuth();
  const [messageText, setMessageText] = useState('');
  const [typingTimeout, setTypingTimeout] = useState(null);
  const messagesEndRef = useRef(null);

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Handle message input change
  const handleInputChange = (e) => {
    setMessageText(e.target.value);
    
    // Send typing status
    if (activeConversation) {
      // Clear previous timeout
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
      
      // Send typing status
      sendTypingStatus(activeConversation.user._id, true);
      
      // Set timeout to stop typing status after 2 seconds
      const timeout = setTimeout(() => {
        sendTypingStatus(activeConversation.user._id, false);
      }, 2000);
      
      setTypingTimeout(timeout);
    }
  };

  // Handle message send
  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!messageText.trim() || !activeConversation) return;
    
    sendMessage(activeConversation.user._id, messageText);
    setMessageText('');
    
    // Clear typing status
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }
    sendTypingStatus(activeConversation.user._id, false);
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Format date for message groups
  const formatDate = (timestamp) => {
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

  // Group messages by date
  const groupMessagesByDate = () => {
    const groups = {};
    
    messages.forEach(message => {
      const date = new Date(message.createdAt).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });
    
    return Object.entries(groups).map(([date, messages]) => ({
      date,
      messages
    }));
  };

  return (
    <div className="chat-container">
      {/* Conversations sidebar */}
      <div className="conversations-sidebar">
        <div className="conversations-header">
          <h2>Messages</h2>
        </div>
        
        <div className="conversations-list">
          {loading && <div className="loading">Loading conversations...</div>}
          
          {conversations.length === 0 && !loading && (
            <div className="no-conversations">No conversations yet</div>
          )}
          
          {conversations.map(conversation => (
            <div 
              key={conversation.user._id}
              className={`conversation-item ${activeConversation?.user._id === conversation.user._id ? 'active' : ''}`}
              onClick={() => setActiveChat(conversation)}
            >
              <div className="conversation-avatar">
                {conversation.user.avatar ? (
                  <img src={conversation.user.avatar} alt={conversation.user.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {conversation.user.name.charAt(0)}
                  </div>
                )}
                <span className={`online-status ${isUserOnline(conversation.user._id) ? 'online' : 'offline'}`}></span>
              </div>
              
              <div className="conversation-info">
                <div className="conversation-header">
                  <h3>{conversation.user.name}</h3>
                  <span className="conversation-time">
                    {formatTime(conversation.updatedAt)}
                  </span>
                </div>
                
                <div className="conversation-preview">
                  <p>{conversation.lastMessage}</p>
                  {conversation.unreadCount > 0 && (
                    <span className="unread-badge">{conversation.unreadCount}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Chat main area */}
      <div className="chat-main">
        {activeConversation ? (
          <>
            {/* Chat header */}
            <div className="chat-header">
              <div className="chat-user-info">
                {activeConversation.user.avatar ? (
                  <img src={activeConversation.user.avatar} alt={activeConversation.user.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {activeConversation.user.name.charAt(0)}
                  </div>
                )}
                
                <div>
                  <h3>{activeConversation.user.name}</h3>
                  <span className={`status ${isUserOnline(activeConversation.user._id) ? 'online' : 'offline'}`}>
                    {isUserOnline(activeConversation.user._id) ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Messages area */}
            <div className="messages-container">
              {loading ? (
                <div className="loading">Loading messages...</div>
              ) : (
                <>
                  {groupMessagesByDate().map(group => (
                    <div key={group.date} className="message-group">
                      <div className="date-separator">
                        <span>{formatDate(group.date)}</span>
                      </div>
                      
                      {group.messages.map(message => (
                        <div 
                          key={message._id}
                          className={`message ${message.sender._id === currentUser._id ? 'sent' : 'received'}`}
                        >
                          <div className="message-content">
                            <p>{message.message}</p>
                            <div className="message-meta">
                              <span className="message-time">{formatTime(message.createdAt)}</span>
                              {message.sender._id === currentUser._id && (
                                <span className="message-status">
                                  {message.isPending ? '⌛' : message.isRead ? '✓✓' : '✓'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                  
                  {isUserTyping(activeConversation.user._id) && (
                    <div className="typing-indicator">
                      <span>{activeConversation.user.name} is typing...</span>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>
            
            {/* Message input */}
            <form className="message-input-container" onSubmit={handleSendMessage}>
              <input
                type="text"
                placeholder="Type a message..."
                value={messageText}
                onChange={handleInputChange}
              />
              <button type="submit" disabled={!messageText.trim()}>
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="no-conversation-selected">
            <h3>Select a conversation to start chatting</h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatWindow; 