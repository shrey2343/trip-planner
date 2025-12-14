import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const router = express.Router();

// Initialize Razorpay lazily when needed
let razorpay = null;
let isMockMode = false;

const ensureRazorpayInitialized = () => {
  if (razorpay !== null) return; // Already checked
  
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  
  if (keyId && keySecret) {
    try {
      razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      isMockMode = false;
      console.log('Razorpay initialized with credentials');
    } catch (e) {
      console.log('Razorpay initialization failed:', e.message);
      isMockMode = true;
    }
  } else {
    isMockMode = true;
    console.log('Razorpay credentials missing. KEY_ID present:', !!keyId, 'KEY_SECRET present:', !!keySecret);
  }
};

// Generate Razorpay order
router.post('/order', async (req, res) => {
  try {
    ensureRazorpayInitialized();
    console.log('=== Creating Razorpay Order ===');
    console.log('Request body:', req.body);
    console.log('Razorpay mode:', isMockMode ? 'Mock' : 'Real');
    console.log('Razorpay instance:', razorpay ? 'Available' : 'Not available');
    console.log('Env check:', {
      has_key_id: !!process.env.RAZORPAY_KEY_ID,
      has_key_secret: !!process.env.RAZORPAY_KEY_SECRET,
    });
    
    const { amount, currency = 'INR', receipt = `receipt_${Date.now()}` } = req.body;
    
    // Validate required fields
    if (!amount) {
      return res.status(400).json({
        success: false,
        message: 'Amount is required'
      });
    }

    // Create order options
    const options = {
      amount: amount * 100, // Convert to paise (Razorpay expects amount in smallest currency unit)
      currency: currency,
      receipt: receipt,
      notes: {
        order_type: 'payment',
        created_at: new Date().toISOString()
      }
    };

    console.log('Order options:', options);

    let order;
    
    if (isMockMode || !razorpay) {
      console.error('Razorpay not configured. Refusing to create mock order for real checkout.');
      return res.status(503).json({
        success: false,
        message: 'Payment gateway not configured on server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.'
      });
    }

    try {
      // Create order using Razorpay API
      order = await razorpay.orders.create(options);
    } catch (razorpayError) {
      console.error('Razorpay API error:', razorpayError);
      return res.status(502).json({
        success: false,
        message: razorpayError?.error?.description || 'Failed to create order with Razorpay',
        error: razorpayError?.error || undefined
      });
    }
    
    console.log('Order created successfully:', order.id);

    res.status(200).json({
      success: true,
      message: 'Order created successfully',
      data: {
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt
      }
    });

  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    });
  }
});

// Verify payment signature
router.post('/verify', async (req, res) => {
  try {
    console.log('=== Verifying Payment ===');
    
    const { order_id, payment_id, signature } = req.body;
    
    // Validate required fields
    if (!order_id || !payment_id || !signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: order_id, payment_id, signature'
      });
    }

    let isSignatureValid = false;

    if (isMockMode || !razorpay) {
      // Mock verification for development
      console.log('Mock payment verification for development');
      isSignatureValid = true; // Always pass in mock mode
    } else {
      // Create signature for verification
      const body = order_id + "|" + payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');

      console.log('Expected signature:', expectedSignature);
      console.log('Received signature:', signature);

      // Verify signature
      isSignatureValid = expectedSignature === signature;
    }

    if (isSignatureValid) {
      console.log('Payment verification successful');
      
      // Here you can add additional logic like:
      // - Save payment details to database
      // - Update order status
      // - Send confirmation email
      // - Update user account
      
      res.status(200).json({
        success: true,
        message: isMockMode ? 'Mock payment verified successfully (development mode)' : 'Payment verified successfully',
        data: {
          order_id,
          payment_id,
          status: 'verified'
        }
      });
    } else {
      console.log('Payment verification failed - Invalid signature');
      
      res.status(400).json({
        success: false,
        message: 'Payment verification failed - Invalid signature'
      });
    }

  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment',
      error: error.message
    });
  }
});

// Get payment details (optional endpoint)
router.get('/payment/:payment_id', async (req, res) => {
  try {
    const { payment_id } = req.params;
    
    let payment;
    
    if (isMockMode || !razorpay) {
      // Mock payment details for development
      console.log('Fetching mock payment details for development');
      payment = {
        id: payment_id,
        amount: 50000,
        currency: 'INR',
        status: 'captured',
        method: 'card',
        description: 'Mock payment for development',
        created_at: new Date().toISOString()
      };
    } else {
      payment = await razorpay.payments.fetch(payment_id);
    }
    
    res.status(200).json({
      success: true,
      data: payment
    });

  } catch (error) {
    console.error('Error fetching payment details:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment details',
      error: error.message
    });
  }
});

export default router;
