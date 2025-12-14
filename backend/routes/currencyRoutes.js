import express from 'express';
import { convertCurrency, getExchangeRates } from '../controllers/currencyController.js';

const router = express.Router();

// Public routes - no authentication required
router.get('/convert', convertCurrency);
router.get('/rates', getExchangeRates);

export default router;
