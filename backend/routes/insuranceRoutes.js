import express from 'express';
import { calculateInsurance } from '../controllers/insuranceController.js';

const router = express.Router();

// Public route - no authentication required
router.post('/calculate', calculateInsurance);

export default router;
