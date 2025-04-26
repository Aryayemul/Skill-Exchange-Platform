import express from 'express';
import {
  sendMessage,
  getConversation,
  getConversations
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getConversations)
  .post(protect, sendMessage);

router.route('/:userId').get(protect, getConversation);

export default router; 