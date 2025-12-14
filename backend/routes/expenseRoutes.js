import express from 'express';
import { createExpense,
     getExpenses,
     getExpensesByTrip,
     getExpenseById,
     updateExpense,
     deleteExpense,
     getExpenseStats } from '../controllers/expenseController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.post('/', createExpense);
router.get('/', getExpenses);
router.get('/stats', getExpenseStats);
router.get('/trip/:tripId', getExpensesByTrip);
router.get('/:id', getExpenseById);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

export default router;
