import express from 'express';
import {
  getSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
  getMySkills,
  searchSkills,
} from '../controllers/skillController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getSkills);
router.get('/search', searchSkills);

// Protected routes - require authentication
router.post('/', protect, createSkill);
router.put('/:id', protect, updateSkill);
router.delete('/:id', protect, deleteSkill);
// Important: This route must be BEFORE the /:id route
router.get('/myskills', protect, getMySkills);
// This must be the LAST route since it's a catch-all for IDs
router.get('/:id', getSkillById);

export default router; 