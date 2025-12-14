import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { 
  getAITripSuggestions, 
  getAIBudgetEstimate, 
  getAIItinerary,
  chatWithAI,
  categorizeExpense,
  optimizeBudget,
  checkAIService 
} from '../controllers/aiController.js';

const router = express.Router();

// AI service health check
router.get('/status', checkAIService);

// Get AI trip suggestions (requires authentication)
router.post('/suggestions', protect, getAITripSuggestions);

// Get AI budget estimate (requires authentication)
router.post('/budget-estimate', protect, getAIBudgetEstimate);

// Get AI-generated itinerary (requires authentication)
router.post('/itinerary', protect, getAIItinerary);

// AI Chat assistant (requires authentication)
router.post('/chat', protect, chatWithAI);

// Categorize expense with AI (requires authentication)
router.post('/categorize-expense', protect, categorizeExpense);

// Optimize budget with AI (requires authentication)
router.post('/optimize-budget', protect, optimizeBudget);

export default router;
