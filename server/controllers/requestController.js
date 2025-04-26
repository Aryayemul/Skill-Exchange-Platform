import asyncHandler from 'express-async-handler';
import Request from '../models/requestModel.js';
import Skill from '../models/skillModel.js';
import User from '../models/userModel.js';
import mongoose from 'mongoose';

// @desc    Create a new request
// @route   POST /api/requests
// @access  Private
const createRequest = asyncHandler(async (req, res) => {
  const { skillId, message } = req.body;
  
  if (!skillId || !message) {
    res.status(400);
    throw new Error('Please provide skillId and message');
  }
  
  try {
    // Convert string to ObjectId if necessary
    const objectIdSkillId = mongoose.Types.ObjectId.isValid(skillId) 
      ? new mongoose.Types.ObjectId(skillId)
      : null;
    
    if (!objectIdSkillId) {
      return res.status(400).json({ 
        message: 'Invalid skill ID format'
      });
    }
    
    console.log(`Creating request: User=${req.user._id}, Skill=${objectIdSkillId}`);
    
    // Get the skill to ensure it exists and to get the receiverId
    const skill = await Skill.findById(objectIdSkillId);
    
    if (!skill) {
      res.status(404);
      throw new Error('Skill not found');
    }
    
    // Check if user is trying to request their own skill
    if (skill.userId.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot request your own skill');
    }
    
    // Check if a request already exists
    const existingRequest = await Request.findOne({
      senderId: req.user._id,
      skillId: objectIdSkillId
    });
    
    if (existingRequest) {
      res.status(400);
      throw new Error('You have already sent a request for this skill');
    }
    
    // Create the request
    const request = await Request.create({
      senderId: req.user._id,
      receiverId: skill.userId,
      skillId: objectIdSkillId,
      message
    });
    
    console.log('Request created:', request);
    
    res.status(201).json(request);
  } catch (error) {
    console.error('Error creating request:', error);
    res.status(400);
    throw new Error(error.message);
  }
});

// @desc    Get requests sent by the current user
// @route   GET /api/requests/sent
// @access  Private
const getSentRequests = asyncHandler(async (req, res) => {
  console.log('Getting sent requests for user:', req.user._id);
  
  try {
    const requests = await Request.find({ senderId: req.user._id })
      .populate('skillId', 'offer seek proficiency description category')
      .populate('receiverId', 'name location rating')
      .sort('-createdAt');
    
    console.log(`Found ${requests.length} sent requests`);
    
    // Add debug information
    if (requests.length > 0) {
      console.log('Sample sent request:', {
        id: requests[0]._id,
        status: requests[0].status,
        hasSkill: !!requests[0].skillId,
        skillInfo: requests[0].skillId ? {
          id: requests[0].skillId._id,
          offer: requests[0].skillId.offer
        } : 'Not populated',
        hasReceiver: !!requests[0].receiverId,
        receiverInfo: requests[0].receiverId ? {
          id: requests[0].receiverId._id,
          name: requests[0].receiverId.name
        } : 'Not populated'
      });
    }
    
    res.json(requests);
  } catch (error) {
    console.error('Error getting sent requests:', error);
    res.status(500).json({ 
      message: 'Error fetching sent requests',
      error: error.message 
    });
  }
});

// @desc    Get requests received by the current user
// @route   GET /api/requests/received
// @access  Private
const getReceivedRequests = asyncHandler(async (req, res) => {
  console.log('Getting received requests for user:', req.user._id);
  
  try {
    const requests = await Request.find({ receiverId: req.user._id })
      .populate('skillId', 'offer seek proficiency description category')
      .populate('senderId', 'name location rating')
      .sort('-createdAt');
    
    console.log(`Found ${requests.length} received requests`);
    
    // Add debug information
    if (requests.length > 0) {
      console.log('Sample received request:', {
        id: requests[0]._id,
        status: requests[0].status,
        hasSkill: !!requests[0].skillId,
        skillInfo: requests[0].skillId ? {
          id: requests[0].skillId._id,
          offer: requests[0].skillId.offer
        } : 'Not populated',
        hasSender: !!requests[0].senderId,
        senderInfo: requests[0].senderId ? {
          id: requests[0].senderId._id,
          name: requests[0].senderId.name
        } : 'Not populated'
      });
    }
    
    res.json(requests);
  } catch (error) {
    console.error('Error getting received requests:', error);
    res.status(500).json({ 
      message: 'Error fetching received requests',
      error: error.message 
    });
  }
});

// @desc    Update request status (approve/decline)
// @route   PUT /api/requests/:id
// @access  Private
const updateRequestStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  if (!status || !['approved', 'declined'].includes(status)) {
    res.status(400);
    throw new Error('Please provide a valid status (approved or declined)');
  }
  
  const request = await Request.findById(req.params.id);
  
  if (!request) {
    res.status(404);
    throw new Error('Request not found');
  }
  
  // Check if the user is the receiver of the request
  if (request.receiverId.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to update this request');
  }
  
  // Update the request
  request.status = status;
  const updatedRequest = await request.save();
  
  res.json(updatedRequest);
});

// @desc    Check request status for a skill
// @route   GET /api/requests/check
// @access  Private
const checkRequestStatus = asyncHandler(async (req, res) => {
  const { skillId } = req.query;
  
  if (!skillId) {
    res.status(400);
    throw new Error('Please provide skillId');
  }
  
  try {
    // Convert string to ObjectId if necessary
    const objectIdSkillId = mongoose.Types.ObjectId.isValid(skillId) 
      ? new mongoose.Types.ObjectId(skillId)
      : null;
    
    if (!objectIdSkillId) {
      return res.status(400).json({ 
        message: 'Invalid skill ID format',
        status: null 
      });
    }
    
    console.log(`Checking request status: User=${req.user._id}, Skill=${objectIdSkillId}`);
    
    const request = await Request.findOne({
      senderId: req.user._id,
      skillId: objectIdSkillId
    });
    
    console.log('Request found:', request);
    
    if (!request) {
      return res.json({ status: null });
    }
    
    res.json({ status: request.status });
  } catch (error) {
    console.error('Error checking request status:', error);
    res.status(500).json({ 
      message: 'Error checking request status', 
      error: error.message,
      status: null 
    });
  }
});

export {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  updateRequestStatus,
  checkRequestStatus
}; 