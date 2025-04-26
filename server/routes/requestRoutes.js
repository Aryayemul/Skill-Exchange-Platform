import express from 'express';
import {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  updateRequestStatus,
  checkRequestStatus
} from '../controllers/requestController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected and require authentication
router.use(protect);

// Create a new request
router.post('/', createRequest);

// Get requests sent by current user
router.get('/sent', getSentRequests);

// Get requests received by current user
router.get('/received', getReceivedRequests);

// Check request status for a skill
router.get('/check', checkRequestStatus);

// Update request status (approve/decline)
router.put('/:id', updateRequestStatus);

export default router; 