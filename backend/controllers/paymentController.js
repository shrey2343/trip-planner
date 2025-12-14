import { config } from '../config/config.js';
import { razorpayConfig, isMockMode, validateRazorpayConfig } from '../config/razorpay.js';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';

// Initialize global inMemoryDB if not exists
if (!global.inMemoryDB) {
  global.inMemoryDB = {
    users: [],
    trips: [],
    destinations: [],
    expenses: [],
    profiles: [],
    bookings: []
  };
}

// Initialize Razorpay
let razorpay;
try {
  if (!isMockMode) {
    validateRazorpayConfig();
    razorpay = new Razorpay({
      key_id: razorpayConfig.key_id,
      key_secret: razorpayConfig.key_secret
    });
    console.log('Razorpay initialized successfully with real credentials');
  } else {
    console.log('Using mock Razorpay for development - no credentials configured');
    razorpay = null;
  }
} catch (error) {
  console.log('Razorpay initialization failed, using mock mode:', error.message);
  razorpay = null;
}

// In-memory payment storage for development
let inMemoryPayments = [];

// Create Razorpay order
const createPaymentIntent = async (req, res) => {
  try {
    console.log('=== Payment Intent Request ===');
    console.log('Request body:', req.body);
    console.log('User from middleware:', req.user);
    console.log('Razorpay mode:', razorpay ? 'Real' : 'Mock');
    console.log('Authorization header:', req.headers.authorization);
    console.log('Razorpay config:', {
      key_id: razorpayConfig.key_id,
      has_secret: !!razorpayConfig.key_secret
    });
    
    const { amount, currency = 'INR', destination, customerDetails } = req.body;
    const userId = req.user?.id;
    
    console.log('Extracted data:', { amount, currency, destination, customerDetails, userId });

    // Validate required fields
    if (!amount || !destination || !customerDetails) {
      console.log('Validation failed - missing fields');
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: amount, destination, customerDetails'
      });
    }
    
    if (!userId) {
      console.log('Validation failed - no user ID');
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Validate customer details
    if (!customerDetails.fullName || !customerDetails.email || !customerDetails.phone) {
      console.log('Validation failed - incomplete customer details');
      return res.status(400).json({
        success: false,
        message: 'Customer details incomplete: fullName, email, and phone are required'
      });
    }

    let order;
    
    if (razorpay) {
      // Use real Razorpay
      const orderOptions = {
        amount: Math.round(amount * 100), // Convert to paise
        currency: currency.toLowerCase(),
        receipt: `receipt_${Date.now()}`,
        notes: {
          destination: destination.name,
          customer_name: customerDetails.fullName,
          customer_email: customerDetails.email,
          user_id: userId
        }
      };
      
      try {
        order = await razorpay.orders.create(orderOptions);
        console.log('Razorpay order created:', order.id);
      } catch (razorpayError) {
        console.error('Razorpay order creation failed:', razorpayError);
        throw new Error(`Payment gateway error: ${razorpayError.error?.description || 'Failed to create order'}`);
      }
    } else {
      // Mock Razorpay for development
      order = {
        id: `order_${Date.now()}`,
        amount: Math.round(amount * 100),
        currency: currency.toLowerCase(),
        receipt: `receipt_${Date.now()}`,
        status: 'created'
      };
      console.log('Mock order created:', order.id);
    }

    // Store order details in database
    const paymentIntent = new Payment({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      status: 'created',
      user: userId,
      destination: destination,
      customer_details: customerDetails,
      metadata: {
        receipt: order.receipt,
        notes: order.notes
      }
    });

    await paymentIntent.save();

    console.log('Payment intent created successfully:', paymentIntent.order_id);
    
    res.status(200).json({
      success: true,
      data: {
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key: razorpayConfig.key_id,
        customer_details: {
          name: customerDetails.fullName,
          email: customerDetails.email,
          contact: customerDetails.phone
        },
        is_mock: !razorpay // Indicate if this is a mock payment
      }
    });

  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    console.error('Error stack:', error.stack);
    
    // Determine if it's a validation error or server error
    const statusCode = error.name === 'ValidationError' ? 400 : 500;
    const message = error.message || 'Failed to create payment order';
    
    res.status(statusCode).json({
      success: false,
      message: message,
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const confirmPayment = async (req, res) => {
  try {
    const { order_id, payment_id, signature } = req.body;
    const userId = req.user.id;

    // Find the payment intent in database
    const paymentIntent = await Payment.findOne({
      order_id: order_id,
      user: userId
    });

    if (!paymentIntent) {
      return res.status(404).json({
        success: false,
        message: 'Payment order not found'
      });
    }

    // Verify payment signature (or simulate for mock payments)
    let isSignatureValid = false;
    
    if (razorpay) {
      // Real Razorpay signature verification
      const expectedSignature = crypto
        .createHmac('sha256', razorpayConfig.key_secret)
        .update(`${order_id}|${payment_id}`)
        .digest('hex');
      isSignatureValid = expectedSignature === signature;
      
      if (!isSignatureValid) {
        console.error('Signature verification failed:', {
          expected: expectedSignature,
          received: signature,
          order_id,
          payment_id
        });
      }
    } else {
      // Mock payment - always accept for development
      isSignatureValid = true;
      console.log('Mock payment - signature verification skipped');
    }

    if (isSignatureValid) {
      // Payment verified successfully
      paymentIntent.status = 'captured';
      paymentIntent.payment_id = payment_id;
      paymentIntent.razorpay_signature = signature;
      await paymentIntent.save();

      // Create booking record
      const booking = new Booking({
        booking_id: `book_${Date.now()}`,
        payment: paymentIntent._id,
        user: userId,
        destination: paymentIntent.destination,
        customer_details: paymentIntent.customer_details,
        travel_details: {
          travelDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          duration: '7 Days, 6 Nights',
          travelers: {
            adults: 2,
            children: 0
          }
        },
        pricing: {
          basePrice: paymentIntent.destination.basePrice,
          taxes: paymentIntent.destination.basePrice * 0.18,
          serviceFee: paymentIntent.destination.basePrice * 0.05,
          totalAmount: paymentIntent.amount / 100,
          currency: paymentIntent.currency
        },
        status: 'confirmed'
      });

      await booking.save();

      res.status(200).json({
        success: true,
        data: {
          order_id: paymentIntent.order_id,
          payment_id: payment_id,
          status: 'succeeded',
          booking: booking,
          message: 'Payment successful! Your booking has been confirmed.'
        }
      });
    } else {
      // Payment verification failed
      paymentIntent.status = 'failed';
      await paymentIntent.save();

      res.status(400).json({
        success: false,
        message: 'Payment verification failed. Please try again.',
        error: 'signature_verification_failed'
      });
    }

  } catch (error) {
    console.error('Error confirming payment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment',
      error: error.message
    });
  }
};

const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    // Fetch payments for user (no populate since Payment.booking is not a ref)
    const payments = await Payment.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const totalPayments = await Payment.countDocuments({ user: userId });

    // Fetch related bookings by payment ids
    const paymentIds = payments.map((p) => p._id);
    const bookings = await Booking.find({ payment: { $in: paymentIds } })
      .select('booking_id status travel_details pricing payment');

    const paymentIdToBooking = new Map(
      bookings.map((b) => [String(b.payment), b])
    );

    const paymentsWithBooking = payments.map((p) => {
      const booking = paymentIdToBooking.get(String(p._id));
      return {
        ...p.toObject(),
        booking: booking
          ? {
              id: booking.booking_id,
              status: booking.status,
              travelDate: booking.travel_details?.travelDate,
              pricing: booking.pricing,
            }
          : p.booking, // keep any embedded booking info if present
      };
    });

    res.status(200).json({
      success: true,
      data: {
        payments: paymentsWithBooking,
        pagination: {
          current_page: Number(page),
          total_pages: Math.ceil(totalPayments / Number(limit || 1)),
          total_items: totalPayments,
          items_per_page: Number(limit),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment history',
      error: error.message,
    });
  }
};

const refundPayment = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const userId = req.user.id;
    const { reason = 'requested_by_customer' } = req.body;

    // Find the payment
    const payment = await Payment.findOne({
      payment_id: paymentId,
      user: userId
    }).populate('booking');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.status !== 'captured') {
      return res.status(400).json({
        success: false,
        message: 'Only successful payments can be refunded'
      });
    }

    if (payment.refund_details) {
      return res.status(400).json({
        success: false,
        message: 'Payment has already been refunded'
      });
    }

    let refund;
    
    if (razorpay) {
      // Process real refund through Razorpay
      try {
        refund = await razorpay.payments.refund(paymentId, {
          amount: payment.amount,
          notes: {
            reason: reason,
            user_id: userId
          }
        });
      } catch (razorpayError) {
        console.error('Razorpay refund failed:', razorpayError);
        throw new Error(`Refund failed: ${razorpayError.error?.description || 'Unknown error'}`);
      }
    } else {
      // Mock refund for development
      refund = {
        id: `re_${Date.now()}`,
        amount: payment.amount,
        status: 'processed',
        created_at: Math.floor(Date.now() / 1000)
      };
    }

    // Update payment with refund details
    payment.status = 'refunded';
    payment.refund_details = {
      refund_id: refund.id,
      amount: refund.amount,
      reason: reason,
      processed_at: new Date()
    };
    await payment.save();

    // Update booking status if exists
    if (payment.booking) {
      payment.booking.status = 'cancelled';
      payment.booking.cancellation = {
        cancelled_at: new Date(),
        reason: reason,
        refund_amount: refund.amount / 100,
        refund_status: 'processed'
      };
      await payment.booking.save();
    }

    res.status(200).json({
      success: true,
      data: {
        refund: {
          id: refund.id,
          amount: refund.amount,
          status: refund.status,
          reason: reason,
          processed_at: new Date()
        },
        message: 'Refund processed successfully'
      }
    });

  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process refund',
      error: error.message
    });
  }
};

// Webhook handler for Razorpay events
const handleWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);
    
    if (!signature || !razorpayConfig.webhook_secret) {
      return res.status(400).json({
        success: false,
        message: 'Webhook signature or secret not configured'
      });
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', razorpayConfig.webhook_secret)
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      console.error('Webhook signature verification failed');
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook signature'
      });
    }

    const event = req.body;
    console.log('Webhook received:', event.event);

    // Handle different payment events
    switch (event.event) {
      case 'payment.captured':
        await handlePaymentCaptured(event.payload.payment.entity);
        break;
      case 'payment.failed':
        await handlePaymentFailed(event.payload.payment.entity);
        break;
      case 'order.paid':
        await handleOrderPaid(event.payload.order.entity);
        break;
      default:
        console.log('Unhandled webhook event:', event.event);
    }

    res.status(200).json({ success: true, message: 'Webhook processed' });

  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed',
      error: error.message
    });
  }
};

// Helper functions for webhook events
const handlePaymentCaptured = async (payment) => {
  console.log('Payment captured:', payment.id);
  
  try {
    const dbPayment = await Payment.findOne({ payment_id: payment.id });
    if (dbPayment) {
      dbPayment.status = 'captured';
      await dbPayment.save();
      console.log('Payment status updated in database');
    }
  } catch (error) {
    console.error('Error updating payment status:', error);
  }
};

const handlePaymentFailed = async (payment) => {
  console.log('Payment failed:', payment.id);
  
  try {
    const dbPayment = await Payment.findOne({ payment_id: payment.id });
    if (dbPayment) {
      dbPayment.status = 'failed';
      await dbPayment.save();
      console.log('Payment failure recorded in database');
    }
  } catch (error) {
    console.error('Error updating payment failure:', error);
  }
};

const handleOrderPaid = async (order) => {
  console.log('Order paid:', order.id);
  
  try {
    const dbPayment = await Payment.findOne({ order_id: order.id });
    if (dbPayment && dbPayment.status === 'captured') {
      // Ensure booking is created and confirmed
      let booking = await Booking.findOne({ payment: dbPayment._id });
      if (!booking) {
        booking = new Booking({
          booking_id: `book_${Date.now()}`,
          payment: dbPayment._id,
          user: dbPayment.user,
          destination: dbPayment.destination,
          customer_details: dbPayment.customer_details,
          travel_details: {
            travelDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            duration: '7 Days, 6 Nights',
            travelers: { adults: 2, children: 0 }
          },
          pricing: {
            basePrice: dbPayment.destination.basePrice,
            taxes: dbPayment.destination.basePrice * 0.18,
            serviceFee: dbPayment.destination.basePrice * 0.05,
            totalAmount: dbPayment.amount / 100,
            currency: dbPayment.currency
          },
          status: 'confirmed'
        });
        await booking.save();
      }
      console.log('Booking confirmed via webhook');
    }
  } catch (error) {
    console.error('Error handling order paid webhook:', error);
  }
};

export {
  createPaymentIntent,
  confirmPayment,
  getPaymentHistory,
  refundPayment,
  handleWebhook
};
