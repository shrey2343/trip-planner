// Razorpay Configuration
export const razorpayConfig = {
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
  
  // Webhook secret for payment verification
  webhook_secret: process.env.RAZORPAY_WEBHOOK_SECRET
};

// Check if we have valid Razorpay credentials
export const isMockMode = !process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET;

// Validation function
export const validateRazorpayConfig = () => {
  if (!razorpayConfig.key_id || !razorpayConfig.key_secret) {
    throw new Error('Razorpay credentials not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables.');
  }
  return true;
};

// For production, you should:
// 1. Get real Razorpay credentials from https://dashboard.razorpay.com/
// 2. Set environment variables:
//    RAZORPAY_KEY_ID=rzp_live_your_live_key_id
//    RAZORPAY_KEY_SECRET=your_live_secret_key
// 3. Update the default values above

export default razorpayConfig;
