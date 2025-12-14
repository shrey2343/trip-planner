import express from 'express';
import { getWeather } from '../controllers/weatherController.js';

const router = express.Router();

// Public route - no authentication required
router.get('/', getWeather);

export default router;
