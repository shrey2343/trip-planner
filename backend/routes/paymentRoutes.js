import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { 
  createPaymentIntent, 
  confirmPayment, 
  getPaymentHistory,
  refundPayment,
  handleWebhook
} from '../controllers/paymentController.js';

const router = express.Router();

// Test route to verify payment system
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Payment system is working!', 
    timestamp: new Date().toISOString(),
    mode: process.env.RAZORPAY_KEY_ID ? 'Real' : 'Mock'
  });
});

// Payment routes
router.post('/create-intent', protect, createPaymentIntent);
router.post('/confirm', protect, confirmPayment);
router.get('/history', protect, getPaymentHistory);
router.post('/refund/:paymentId', protect, refundPayment);

// Webhook route (no authentication required - uses signature verification)
router.post('/webhook', handleWebhook);

export default router;
