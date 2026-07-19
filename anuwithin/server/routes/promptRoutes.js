import express from 'express';
import { getTodaysPrompt, createPrompt, markPromptUsed,getRandomPrompt } from '../controllers/promptController.js';
import {  isAdmin, verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/today', getTodaysPrompt);
router.post('/create', verifyToken, isAdmin, createPrompt);
router.post('/:promptId/use', verifyToken, markPromptUsed);
router.get('/random', getRandomPrompt); // ✅ NEW LINE
export default router;