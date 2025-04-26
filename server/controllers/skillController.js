import asyncHandler from 'express-async-handler';
import Skill from '../models/skillModel.js';
import User from '../models/userModel.js';

// @desc    Get all skills
// @route   GET /api/skills
// @access  Public
const getSkills = asyncHandler(async (req, res) => {
  const skills = await Skill.find({}).sort({ createdAt: -1 });
  res.json(skills);
});

// @desc    Get skills by ID
// @route   GET /api/skills/:id
// @access  Public
const getSkillById = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  
  if (skill) {
    res.json(skill);
  } else {
    res.status(404);
    throw new Error('Skill not found');
  }
});

// @desc    Create a skill
// @route   POST /api/skills
// @access  Private
const createSkill = asyncHandler(async (req, res) => {
  const { 
    offer, 
    seek, 
    proficiency, 
    description, 
    category, 
    availability, 
    status,
    // User info fields
    userName,
    userLocation,
    userRating,
    userAvailability 
  } = req.body;
  
  try {
    // Get user from authenticated request
    const user = req.user;
    
    // Create new skill
    const skill = await Skill.create({
      userId: user._id,
      offer,
      seek,
      proficiency,
      description,
      category,
      availability: availability || 'Flexible',
      status: status || 'available',
      // Use provided user info or fall back to authenticated user data
      userName: userName || user.name,
      userLocation: userLocation || user.location,
      userRating: userRating !== undefined ? userRating : (user.rating || 0),
      userAvailability: userAvailability || availability || 'Flexible'
    });
    
    if (skill) {
      res.status(201).json(skill);
    } else {
      res.status(400);
      throw new Error('Invalid skill data');
    }
  } catch (error) {
    console.error('Error creating skill:', error);
    res.status(400);
    throw new Error(error.message || 'Failed to create skill');
  }
});

// @desc    Update a skill
// @route   PUT /api/skills/:id
// @access  Private
const updateSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  
  if (!skill) {
    res.status(404);
    throw new Error('Skill not found');
  }
  
  // Check if user is authorized to update this skill
  if (skill.userId.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to update this skill');
  }
  
  // Update skill data
  skill.offer = req.body.offer || skill.offer;
  skill.seek = req.body.seek || skill.seek;
  skill.proficiency = req.body.proficiency || skill.proficiency;
  skill.description = req.body.description || skill.description;
  skill.category = req.body.category || skill.category;
  skill.availability = req.body.availability || skill.availability;
  skill.status = req.body.status || skill.status;
  
  // Update user-related fields if provided
  if (req.body.userName) skill.userName = req.body.userName;
  if (req.body.userLocation) skill.userLocation = req.body.userLocation;
  if (req.body.userRating !== undefined) skill.userRating = req.body.userRating;
  if (req.body.userAvailability) skill.userAvailability = req.body.userAvailability;
  
  const updatedSkill = await skill.save();
  
  res.json(updatedSkill);
});

// @desc    Delete a skill
// @route   DELETE /api/skills/:id
// @access  Private
const deleteSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  
  if (!skill) {
    res.status(404);
    throw new Error('Skill not found');
  }
  
  // Check if user is authorized to delete this skill
  if (skill.userId.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to delete this skill');
  }
  
  // Use deleteOne() instead of remove() which is deprecated
  await Skill.deleteOne({ _id: req.params.id });
  
  res.json({ message: 'Skill removed' });
});

// @desc    Get my skills
// @route   GET /api/skills/myskills
// @access  Private
const getMySkills = asyncHandler(async (req, res) => {
  const skills = await Skill.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json(skills);
});

// @desc    Search skills
// @route   GET /api/skills/search
// @access  Public
const searchSkills = asyncHandler(async (req, res) => {
  const { searchTerm, category } = req.query;
  
  let query = {};
  
  // If searchTerm is provided, perform a text search
  if (searchTerm) {
    query.$text = { $search: searchTerm };
  }
  
  // If category is provided, filter by category
  if (category) {
    query.category = category;
  }
  
  const skills = await Skill.find(query).sort({ createdAt: -1 });
  res.json(skills);
});

export {
  getSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
  getMySkills,
  searchSkills,
}; 