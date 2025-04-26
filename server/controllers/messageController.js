import Message from '../models/messageModel.js';
import Request from '../models/requestModel.js';
import mongoose from 'mongoose';

// @desc    Send a message to another user
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    console.log('Message send request received:', req.body);
    const { receiverId, text } = req.body;
    
    if (!receiverId || !text) {
      console.log('Missing required fields:', { receiverId, text });
      return res.status(400).json({ message: 'Please provide receiverId and text for the message' });
    }

    // Convert IDs to ObjectId if they're not already
    let recipientId;
    try {
      recipientId = mongoose.Types.ObjectId.isValid(receiverId) 
        ? new mongoose.Types.ObjectId(receiverId) 
        : null;
    } catch (err) {
      console.error('Error converting receiverId to ObjectId:', err);
      return res.status(400).json({ message: 'Invalid receiver ID format: ' + err.message });
    }

    if (!recipientId) {
      console.log('Invalid receiverId format:', receiverId);
      return res.status(400).json({ message: 'Invalid receiver ID format' });
    }

    // Ensure req.user._id is an ObjectId
    let senderId;
    try {
      senderId = mongoose.Types.ObjectId.isValid(req.user._id.toString()) 
        ? new mongoose.Types.ObjectId(req.user._id.toString())
        : null;
    } catch (err) {
      console.error('Error converting senderId to ObjectId:', err);
      return res.status(400).json({ message: 'Invalid sender ID format: ' + err.message });
    }

    if (!senderId) {
      console.error('Invalid sender ID:', req.user._id);
      return res.status(400).json({ message: 'Invalid sender ID format' });
    }

    console.log('Checking for approved request between', senderId, 'and', recipientId);

    // Check if there's an approved request between users (either direction)
    const approvedRequest = await Request.findOne({
      $or: [
        { senderId: senderId, receiverId: recipientId, status: 'approved' },
        { senderId: recipientId, receiverId: senderId, status: 'approved' }
      ]
    });

    console.log('Approved request found:', approvedRequest);

    if (!approvedRequest) {
      return res.status(403).json({ 
        message: 'You can only message users who have accepted your connection request' 
      });
    }

    // Create the message document with all required fields
    const newMessage = new Message({
      sender: senderId,
      recipient: recipientId,
      content: text,
      relatedRequest: approvedRequest._id // Link this message to the approved request
    });
    
    console.log('Creating message with data:', {
      sender: senderId.toString(),
      recipient: recipientId.toString(),
      content: text,
      relatedRequest: approvedRequest._id.toString()
    });
    
    // Save the message
    const savedMessage = await newMessage.save();
    console.log('Message created:', savedMessage);

    // Return the message with field names the frontend expects
    const messageForClient = {
      _id: savedMessage._id,
      senderId: savedMessage.sender,
      receiverId: savedMessage.recipient,
      text: savedMessage.content,
      createdAt: savedMessage.createdAt,
      read: savedMessage.read
    };

    console.log('Returning message to client:', messageForClient);
    res.status(201).json(messageForClient);
  } catch (error) {
    console.error('Error sending message:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ 
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack
    });
  }
};

// @desc    Get conversation with another user
// @route   GET /api/messages/:userId
// @access  Private
export const getConversation = async (req, res) => {
  try {
    console.log('Get conversation request received for user:', req.params.userId);
    const otherUserId = req.params.userId;
    
    // Convert to ObjectId if it's not already
    let otherUserObjectId;
    try {
      otherUserObjectId = mongoose.Types.ObjectId.isValid(otherUserId) 
        ? new mongoose.Types.ObjectId(otherUserId) 
        : null;
    } catch (err) {
      console.error('Error converting otherUserId to ObjectId:', err);
      return res.status(400).json({ message: 'Invalid user ID format: ' + err.message });
    }

    if (!otherUserObjectId) {
      console.log('Invalid user ID format:', otherUserId);
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
    
    // Ensure req.user._id is an ObjectId
    let currentUserId;
    try {
      currentUserId = mongoose.Types.ObjectId.isValid(req.user._id.toString()) 
        ? new mongoose.Types.ObjectId(req.user._id.toString())
        : null;
    } catch (err) {
      console.error('Error converting currentUserId to ObjectId:', err);
      return res.status(400).json({ message: 'Invalid current user ID format: ' + err.message });
    }
      
    if (!currentUserId) {
      console.error('Invalid current user ID:', req.user._id);
      return res.status(400).json({ message: 'Invalid current user ID format' });
    }
      
    console.log('Checking for approved request between', currentUserId, 'and', otherUserObjectId);

    // Check if there's an approved request between users (either direction)
    const approvedRequest = await Request.findOne({
      $or: [
        { senderId: currentUserId, receiverId: otherUserObjectId, status: 'approved' },
        { senderId: otherUserObjectId, receiverId: currentUserId, status: 'approved' }
      ]
    });
    
    console.log('Approved request found:', approvedRequest);

    if (!approvedRequest) {
      return res.status(403).json({ 
        message: 'You can only view messages with users who have accepted your connection request' 
      });
    }

    console.log('Finding messages between', currentUserId, 'and', otherUserObjectId);
    
    const messages = await Message.find({
      $or: [
        { sender: currentUserId, recipient: otherUserObjectId },
        { sender: otherUserObjectId, recipient: currentUserId }
      ]
    }).sort({ createdAt: 1 });
    
    console.log('Found messages count:', messages.length);

    // Mark messages as read if they were sent to current user
    await Message.updateMany(
      { sender: otherUserObjectId, recipient: currentUserId, read: false },
      { read: true }
    );

    // Convert messages to a format the frontend expects
    const messagesForClient = messages.map(msg => ({
      _id: msg._id,
      senderId: msg.sender,
      receiverId: msg.recipient,
      text: msg.content,
      createdAt: msg.createdAt,
      read: msg.read
    }));
    
    console.log('Returning messages to client:', messagesForClient);
    res.json(messagesForClient);
  } catch (error) {
    console.error('Error getting conversation:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ 
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack
    });
  }
};

// @desc    Get all conversations for the current user
// @route   GET /api/messages
// @access  Private
export const getConversations = async (req, res) => {
  try {
    console.log('Get conversations request received for user:', req.user._id);
    const userId = req.user._id;
    
    // First get all messages where the user is either sender or recipient to find existing conversations
    console.log('Finding conversations via messages for user:', userId);
    const messages = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender: new mongoose.Types.ObjectId(userId) },
            { recipient: new mongoose.Types.ObjectId(userId) }
          ]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$sender", new mongoose.Types.ObjectId(userId)] },
              "$recipient",
              "$sender"
            ]
          },
          lastMessage: { $first: "$content" },
          lastMessageDate: { $first: "$createdAt" },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [
                  { $eq: ["$recipient", new mongoose.Types.ObjectId(userId)] },
                  { $eq: ["$read", false] }
                ]},
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $unwind: '$userInfo'
      },
      {
        $project: {
          userId: '$_id',
          userName: '$userInfo.name',
          userLocation: '$userInfo.location',
          lastMessage: 1,
          updatedAt: '$lastMessageDate',
          unreadCount: 1
        }
      }
    ]);
    
    console.log('Found message-based conversations:', messages.length);

    // Now get all approved connection requests to include users with no messages yet
    // Find all approved requests where the user is either sender or receiver
    console.log('Finding conversations via approved requests for user:', userId);
    const approvedRequests = await Request.find({
      $or: [
        { senderId: userId, status: 'approved' },
        { receiverId: userId, status: 'approved' }
      ]
    }).populate('senderId', 'name location')
      .populate('receiverId', 'name location')
      .populate('skillId', 'offer');
    
    console.log('Found approved requests:', approvedRequests.length);

    // Transform the requests into conversation objects
    const connectionConversations = approvedRequests.map(request => {
      // Determine if current user is sender or receiver
      const otherUser = request.senderId._id.toString() === userId.toString()
        ? request.receiverId
        : request.senderId;
      
      // Safe access to nested properties with null checks
      const skillName = request.skillId && request.skillId.offer 
        ? request.skillId.offer 
        : 'Skill Exchange';
      
      return {
        userId: otherUser._id,
        userName: otherUser.name,
        userLocation: otherUser.location || 'Unknown Location',
        skillName: skillName,
        // Default values if no messages exist yet
        lastMessage: 'Start a conversation',
        updatedAt: request.updatedAt,
        unreadCount: 0
      };
    });

    // Combine message-based conversations with connection-based conversations
    // and remove duplicates (prefer the message-based one if it exists)
    const existingUserIds = new Set(messages.map(m => m.userId.toString()));
    
    const additionalConnections = connectionConversations.filter(
      conn => !existingUserIds.has(conn.userId.toString())
    );
    
    console.log('Found additional connections from requests:', additionalConnections.length);

    const allConversations = [...messages, ...additionalConnections];
    
    // Sort by date (most recent first)
    allConversations.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    
    console.log('Total conversations returned:', allConversations.length);
    res.json(allConversations);
  } catch (error) {
    console.error('Error getting conversations:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ message: error.message });
  }
};