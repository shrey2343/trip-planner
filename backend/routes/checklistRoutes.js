import express from 'express';
import { getChecklist, saveChecklist } from '../controllers/checklistController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes - require authentication
router.get('/:tripId', protect, getChecklist);
router.post('/:tripId', protect, saveChecklist);

export default router;
