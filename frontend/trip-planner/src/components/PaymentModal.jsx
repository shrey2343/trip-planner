import { useState } from 'react';
import { X, CreditCard, Calendar, MapPin, Users, DollarSign } from 'lucide-react';
import { razorpayAPI, tripAPI } from '../services/api.js';
import { useToast } from "./ToastProvider.jsx";

const PaymentModal = ({ isOpen, onClose, destination, onPaymentSuccess }) => {
  const toast = useToast();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    billingAddress: '',
    city: '',
    zipCode: '',
    country: 'India'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1); // 1: Details, 2: Payment, 3: Confirmation

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatCardNumber = (value) => {
    return value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiryDate = (value) => {
    return value.replace(/\D/g, '').replace(/(.{2})/, '$1/').trim();
  };

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value);
    setFormData(prev => ({
      ...prev,
      cardNumber: formatted
    }));
  };

  const handleExpiryChange = (e) => {
    const formatted = formatExpiryDate(e.target.value);
    setFormData(prev => ({
      ...prev,
      expiryDate: formatted
    }));
  };

  const calculateTotal = () => {
    const basePrice = destination?.basePrice || 50000;
    const taxes = basePrice * 0.18; // 18% GST
    const serviceFee = basePrice * 0.05; // 5% service fee
    return basePrice + taxes + serviceFee;
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      console.log('=== Payment Request ===');
      console.log('Amount:', calculateTotal());
      console.log('Destination:', destination);
      console.log('Customer Details:', formData);
      
      // Step 1: Create Razorpay order using new API
      const orderResponse = await razorpayAPI.createOrder(calculateTotal());

      console.log('Order response:', orderResponse);

      if (!orderResponse.data.success) {
        throw new Error(orderResponse.data.message || 'Failed to create payment order');
      }

      const { order_id, amount, currency } = orderResponse.data.data;

             // Real mode unless the key is missing
       const isMockMode = !import.meta.env.VITE_RAZORPAY_KEY_ID;
      
      console.log('Payment mode check:', {
        hasKey: !!import.meta.env.VITE_RAZORPAY_KEY_ID,
        keyValue: import.meta.env.VITE_RAZORPAY_KEY_ID,
        isMockMode: isMockMode
      });
      
      if (isMockMode) {
        console.log('Mock mode: Simulating payment success');
        
        // Simulate payment success for mock payments
        const paymentData = {
          id: order_id,
          amount: calculateTotal(),
          currency: 'INR',
          destination: destination.name,
          customer: formData.fullName,
          email: formData.email,
          status: 'succeeded',
          timestamp: new Date().toISOString(),
          booking: {
            id: 'book_' + Date.now(),
            destination: destination,
            amount: calculateTotal(),
            status: 'confirmed'
          }
        };

        // Also create a trip record so it appears on My Trips
        try {
          await tripAPI.createTrip({
            title: `${destination?.name || 'Trip'} Trip`,
            destination: destination?.name || 'Unknown',
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            budget: calculateTotal(),
            description: `Booked trip to ${destination?.name || 'destination'}`
          });
        } catch (_) {}

        setStep(3);
        onPaymentSuccess(paymentData);
        setIsProcessing(false);
        return;
      }

      // Step 2: Open Razorpay checkout (only if not in mock mode)
      if (!isMockMode) {
                 const options = {
           key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: amount,
          currency: currency,
          name: 'Trip Planner',
          description: `Booking for ${destination.name}`,
          order_id: order_id,
          prefill: {
            name: formData.fullName,
            email: formData.email,
            contact: formData.phone
          },
          theme: {
            color: '#3B82F6'
          },
                    handler: async function (response) {
            try {
              console.log('Payment response received:', response);
              
              // Step 3: Verify payment on backend
              const verifyResponse = await razorpayAPI.verifyPayment({
                order_id: response.razorpay_order_id,
                payment_id: response.razorpay_payment_id,
                signature: response.razorpay_signature
              });

              console.log('Payment verification response:', verifyResponse.data);

              if (verifyResponse.data.success) {
                // Payment successful
                const paymentData = {
                  id: response.razorpay_payment_id,
                  amount: calculateTotal(),
                  currency: 'INR',
                  destination: destination.name,
                  customer: formData.fullName,
                  email: formData.email,
                  status: 'succeeded',
                  timestamp: new Date().toISOString(),
                  booking: {
                    id: 'book_' + Date.now(),
                    destination: destination,
                    amount: calculateTotal(),
                    status: 'confirmed'
                  }
                };

                // Also create a trip record so it appears on My Trips
                try {
                  await tripAPI.createTrip({
                    title: `${destination?.name || 'Trip'} Trip`,
                    destination: destination?.name || 'Unknown',
                    startDate: new Date().toISOString(),
                    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                    budget: calculateTotal(),
                    description: `Booked trip to ${destination?.name || 'destination'}`
                  });
                } catch (_) {}

                setStep(3);
                onPaymentSuccess(paymentData);
              } else {
                throw new Error(verifyResponse.data.message || 'Payment verification failed');
              }
            } catch (error) {
              console.error('Payment verification failed:', error);
              toast.error(`Payment verification failed: ${error.message || 'Please try again.'}`);
            } finally {
              setIsProcessing(false);
            }
          },
          modal: {
            ondismiss: function() {
              console.log('Payment modal dismissed');
              setIsProcessing(false);
            }
          },
          retry: {
            enabled: true,
            max_count: 3
          }
        };

        // Check if Razorpay is available
        if (window.Razorpay) {
          const razorpay = new window.Razorpay(options);
          razorpay.open();
        } else {
          throw new Error('Razorpay SDK not loaded. Please refresh the page and try again.');
        }
      }

    } catch (error) {
      console.error('Payment failed:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      const errorMessage = error.response?.data?.message || error.message || 'Please try again.';
      toast.error(`Payment failed: ${errorMessage}`);
      setIsProcessing(false);
    }
  };

  const resetModal = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      billingAddress: '',
      city: '',
      zipCode: '',
      country: 'India'
    });
    setStep(1);
    setIsProcessing(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">
            {step === 1 && 'Booking Details'}
            {step === 2 && 'Payment Information'}
            {step === 3 && 'Booking Confirmed!'}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 1 && (
            <div className="space-y-6">
              {/* Destination Summary */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-blue-600" />
                  {destination?.name}
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>7 Days, 6 Nights</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Users className="w-4 h-4 mr-2" />
                    <span>2 Adults</span>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm text-gray-600">Package Price</span>
                  <span className="font-semibold text-lg text-gray-900">
                    ₹{destination?.basePrice?.toLocaleString() || '50,000'}
                  </span>
                </div>
              </div>

              {/* Customer Details Form */}
              <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Country
                    </label>
                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="India">India</option>
                      <option value="USA">United States</option>
                      <option value="UK">United Kingdom</option>
                      <option value="Canada">Canada</option>
                      <option value="Australia">Australia</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                  >
                    Continue to Payment
                    <CreditCard className="w-4 h-4 ml-2" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              {/* Payment Summary */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                  Payment Summary
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Package Price</span>
                    <span>₹{destination?.basePrice?.toLocaleString() || '50,000'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Taxes (18% GST)</span>
                    <span>₹{((destination?.basePrice || 50000) * 0.18).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Service Fee</span>
                    <span>₹{((destination?.basePrice || 50000) * 0.05).toLocaleString()}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-semibold">
                    <span>Total Amount</span>
                    <span className="text-green-600">₹{calculateTotal().toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Razorpay Payment */}
              <div className="text-center space-y-4">
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center justify-center mb-2">
                    <img 
                      src="https://razorpay.com/assets/razorpay-logo.svg" 
                      alt="Razorpay" 
                      className="h-6"
                    />
                  </div>
                  <p className="text-sm text-gray-600">
                    Secure payment powered by Razorpay
                  </p>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        Pay ₹{calculateTotal().toLocaleString()}
                        <CreditCard className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h3>
                <p className="text-gray-600 mb-4">
                  Your booking for <span className="font-semibold">{destination?.name}</span> has been confirmed.
                </p>
                <p className="text-sm text-gray-500">
                  Booking ID: <span className="font-mono">book_{Date.now()}</span>
                </p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 text-left">
                <h4 className="font-semibold text-gray-900 mb-2">What's Next?</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• You'll receive a confirmation email shortly</li>
                  <li>• Our travel experts will contact you within 24 hours</li>
                  <li>• Detailed itinerary will be shared 7 days before travel</li>
                  <li>• 24/7 customer support available throughout your trip</li>
                </ul>
              </div>

              <button
                onClick={handleClose}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;

