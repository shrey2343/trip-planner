import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Payment = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'

  // Load Razorpay script
  useEffect(() => {
    const loadRazorpayScript = () => {
      return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    };

    loadRazorpayScript();
  }, []);

  // Handle payment process
  const handlePayment = async () => {
    try {
      setLoading(true);
      setMessage('');
      setMessageType('');

      console.log('=== Starting Payment Process ===');

      // Step 1: Create order on backend
      console.log('Step 1: Creating order...');
      const orderResponse = await axios.post('http://localhost:3000/api/payment/order', {
        amount: 500, // ₹500
        currency: 'INR',
        receipt: `receipt_${Date.now()}`
      });

      if (!orderResponse.data.success) {
        throw new Error(orderResponse.data.message || 'Failed to create order');
      }

      const { order_id, amount, currency } = orderResponse.data.data;
      console.log('Order created:', order_id);

      // Step 2: Open Razorpay checkout
      console.log('Step 2: Opening Razorpay checkout...');
      
             const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: 'Trip Planner',
        description: 'Payment for trip booking',
        order_id: order_id,
        handler: async function (response) {
          console.log('Payment successful:', response);
          
          // Step 3: Verify payment on backend
          console.log('Step 3: Verifying payment...');
          try {
            const verifyResponse = await axios.post('http://localhost:3000/api/payment/verify', {
              order_id: response.razorpay_order_id,
              payment_id: response.razorpay_payment_id,
              signature: response.razorpay_signature
            });

            if (verifyResponse.data.success) {
              setMessage('Payment successful! Your booking is confirmed.');
              setMessageType('success');
              console.log('Payment verified successfully');
            } else {
              setMessage('Payment verification failed. Please contact support.');
              setMessageType('error');
              console.error('Payment verification failed:', verifyResponse.data.message);
            }
          } catch (verifyError) {
            setMessage('Payment verification failed. Please contact support.');
            setMessageType('error');
            console.error('Error verifying payment:', verifyError);
          }
        },
        prefill: {
          name: 'John Doe',
          email: 'john@example.com',
          contact: '9999999999'
        },
        notes: {
          address: 'Trip Planner Office'
        },
        theme: {
          color: '#3399cc'
        },
        modal: {
          ondismiss: function() {
            console.log('Payment modal dismissed');
            setMessage('Payment cancelled by user');
            setMessageType('error');
          }
        }
      };

      // Check if Razorpay is loaded
      if (window.Razorpay) {
        const razorpay = new window.Razorpay(options);
        razorpay.open();
      } else {
        throw new Error('Razorpay SDK not loaded. Please refresh the page and try again.');
      }

    } catch (error) {
      console.error('Payment error:', error);
      setMessage(error.response?.data?.message || error.message || 'Payment failed. Please try again.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Razorpay Payment Demo
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Test the complete payment flow
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          {/* Payment Details */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Details</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-medium">₹500.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Currency:</span>
                <span className="font-medium">INR</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Description:</span>
                <span className="font-medium">Trip Booking</span>
              </div>
            </div>
          </div>

          {/* Pay Now Button */}
          <button
            onClick={handlePayment}
            disabled={loading}
            className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
            } transition-colors duration-200`}
          >
            {loading ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Processing...
              </div>
            ) : (
              'Pay Now ₹500'
            )}
          </button>

          {/* Message Display */}
          {message && (
            <div className={`mt-4 p-4 rounded-md ${
              messageType === 'success' 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex">
                <div className="flex-shrink-0">
                  {messageType === 'success' ? (
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    messageType === 'success' ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {message}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="mt-6 text-xs text-gray-500">
            <p className="font-medium mb-2">Test Card Details:</p>
            <p>Card Number: 4111 1111 1111 1111</p>
            <p>CVV: Any 3 digits</p>
            <p>Expiry: Any future date</p>
          </div>
        </div>

        {/* Flow Information */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Payment Flow:</h4>
          <ol className="text-xs text-blue-800 space-y-1">
            <li>1. Click "Pay Now" → Backend creates Razorpay order</li>
            <li>2. Razorpay checkout opens with order details</li>
            <li>3. User completes payment using test card</li>
            <li>4. Razorpay returns payment response</li>
            <li>5. Frontend sends details to backend for verification</li>
            <li>6. Backend confirms signature and shows success message</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default Payment;
