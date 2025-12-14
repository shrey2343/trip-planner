import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { tripAPI, razorpayAPI } from "../services/api";
import { useToast } from "../components/ToastProvider.jsx";

export default function TripForm() {
  const navigate = useNavigate();
  const toast = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    const loadRazorpayScript = () => {
      if (window.Razorpay) return; // Already loaded
      
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    };

    loadRazorpayScript();
  }, []);
  
  const [tripData, setTripData] = useState({
    title: "",
    destination: "",
    startDate: "",
    endDate: "",
    budget: "",
    description: "",
    activities: "",
    accommodation: "",
    transportation: ""
  });

  const handleChange = (e) => {
    setTripData({
      ...tripData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validate required fields
    if (!tripData.title || !tripData.destination || !tripData.startDate || !tripData.endDate) {
      setError("Please fill in all required fields");
      return;
    }

    // Check if budget is provided
    if (!tripData.budget || tripData.budget <= 0) {
      setError("Please enter a valid budget amount");
      return;
    }

    // Check if user is logged in
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please login first");
        navigate("/login");
        return;
      }

    // Show payment modal
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await tripAPI.createTrip(tripData);

      if (response.data.success) {
        toast.success("Trip planned successfully! 🎉 Payment completed!");
        navigate("/trips");
      } else {
        setError(response.data.message || "Failed to create trip");
      }
    } catch (err) {
      console.error("Trip Creation Error:", err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Failed to create trip. Please try again.");
      }
    } finally {
      setIsLoading(false);
      setShowPaymentModal(false);
    }
  };

  const handlePayment = async () => {
    try {
      setIsProcessingPayment(true);
      setError("");

      console.log("Creating payment for trip budget:", tripData.budget);
      
      // Create Razorpay order
      const orderResponse = await razorpayAPI.createOrder(parseInt(tripData.budget));

      if (!orderResponse.data.success) {
        throw new Error(orderResponse.data.message || 'Failed to create payment order');
      }

      const { order_id, amount, currency } = orderResponse.data.data;

      // Check if Razorpay key is configured
      if (!import.meta.env.VITE_RAZORPAY_KEY_ID) {
        throw new Error('Razorpay key not configured. Set VITE_RAZORPAY_KEY_ID in your frontend .env');
      }

      // Open Razorpay checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: 'Trip Planner',
        description: `Payment for trip: ${tripData.title}`,
        order_id: order_id,
        prefill: {
          name: JSON.parse(localStorage.getItem("user"))?.name || 'User',
          email: JSON.parse(localStorage.getItem("user"))?.email || 'user@example.com',
          contact: '9999999999'
        },
        theme: {
          color: '#3B82F6'
        },
        handler: async function (response) {
          try {
            console.log('Payment response received:', response);
            
            // Verify payment
            const verifyResponse = await razorpayAPI.verifyPayment({
              order_id: response.razorpay_order_id,
              payment_id: response.razorpay_payment_id,
              signature: response.razorpay_signature
            });

            if (verifyResponse.data.success) {
              console.log('Payment verified successfully');
              handlePaymentSuccess();
            } else {
              throw new Error(verifyResponse.data.message || 'Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            setError(`Payment verification failed: ${error.message || 'Please try again.'}`);
            setIsProcessingPayment(false);
          }
        },
        modal: {
          ondismiss: function() {
            console.log('Payment modal dismissed');
            setIsProcessingPayment(false);
          }
        }
      };

      // Check if Razorpay is available
      if (window.Razorpay) {
        const razorpay = new window.Razorpay(options);
        razorpay.open();
      } else {
        throw new Error('Razorpay SDK not loaded. Please refresh the page and try again.');
      }

    } catch (error) {
      console.error('Payment failed:', error);
      setError(error.response?.data?.message || error.message || 'Payment failed. Please try again.');
      setIsProcessingPayment(false);
    }
  };



  return (
    <div className="min-h-screen bg-slate-900 pt-20">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Plan Your Dream Trip ✈️
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Fill in the details below to create your perfect travel itinerary
          </p>
        </div>

        {/* Trip Form */}
        <div className="bg-slate-800 rounded-2xl p-8 border border-slate-600">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Trip Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={tripData.title}
                  onChange={handleChange}
                  placeholder="e.g., Summer Vacation in Bali"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Destination *
                </label>
                <input
                  type="text"
                  name="destination"
                  value={tripData.destination}
                  onChange={handleChange}
                  placeholder="e.g., Bali, Indonesia"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Start Date *
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={tripData.startDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  End Date *
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={tripData.endDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                />
              </div>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Budget (₹) *
              </label>
              <input
                type="number"
                name="budget"
                value={tripData.budget}
                onChange={handleChange}
                placeholder="e.g., 50000"
                min="1"
                className="w-full px-4 py-3 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                required
              />
              <p className="text-xs text-slate-400 mt-1">
                This amount will be charged when you confirm your trip booking
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Trip Description
              </label>
              <textarea
                name="description"
                value={tripData.description}
                onChange={handleChange}
                placeholder="Describe your trip plans, what you want to see, experience..."
                rows="4"
                className="w-full px-4 py-3 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              />
            </div>

            {/* Activities */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Planned Activities
              </label>
              <textarea
                name="activities"
                value={tripData.activities}
                onChange={handleChange}
                placeholder="e.g., Visit temples, Beach hopping, Local food tour..."
                rows="3"
                className="w-full px-4 py-3 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              />
            </div>

            {/* Accommodation & Transportation */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Accommodation
                </label>
                <input
                  type="text"
                  name="accommodation"
                  value={tripData.accommodation}
                  onChange={handleChange}
                  placeholder="e.g., Hotel, Hostel, Airbnb"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Transportation
                </label>
                <input
                  type="text"
                  name="transportation"
                  value={tripData.transportation}
                  onChange={handleChange}
                  placeholder="e.g., Flight, Train, Bus"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Creating Trip...
                  </div>
                ) : (
                  <>
                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Proceed to Payment
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/trips")}
                className="flex-1 bg-slate-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-slate-700 transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            {/* Header */}
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Complete Your Trip Payment
              </h2>
              <p className="text-gray-600">
                Pay ₹{tripData.budget?.toLocaleString()} to confirm your trip booking
              </p>
            </div>

            {/* Trip Summary */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Trip Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Trip:</span>
                  <span className="font-medium">{tripData.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Destination:</span>
                  <span className="font-medium">{tripData.destination}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-medium">
                    {tripData.startDate && tripData.endDate 
                      ? `${new Date(tripData.startDate).toLocaleDateString()} - ${new Date(tripData.endDate).toLocaleDateString()}`
                      : 'Not specified'
                    }
                  </span>
                </div>
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Total Amount:</span>
                  <span className="text-green-600">₹{tripData.budget?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Payment Button */}
            <div className="space-y-3">
              <button
                onClick={handlePayment}
                disabled={isProcessingPayment}
                className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessingPayment ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Pay ₹{tripData.budget?.toLocaleString()}
                  </>
                )}
              </button>

              <button
                onClick={() => setShowPaymentModal(false)}
                className="w-full bg-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>

            {/* Security Note */}
            <div className="mt-4 text-center">
              <p className="text-xs text-gray-500">
                🔒 Secure payment powered by Razorpay
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Itinerary Modal */}
      {showItinerary && itinerary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-slate-700">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-700 sticky top-0 bg-slate-900 z-10">
              <div className="flex items-center">
                <svg className="w-6 h-6 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h2 className="text-2xl font-bold text-white">AI Generated Itinerary</h2>
              </div>
              <button
                onClick={() => setShowItinerary(false)}
                className="p-2 hover:bg-slate-800 rounded-full transition-colors"
              >
                <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Destination Info */}
              <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-500/30">
                <h3 className="text-xl font-semibold text-white mb-2">{itinerary.destination}</h3>
                <p className="text-slate-300">{itinerary.duration} days of adventure</p>
              </div>

              {/* Day-by-Day Itinerary */}
              <div className="space-y-4">
                {itinerary.itinerary?.map((day, index) => (
                  <div key={index} className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                    <div className="flex items-center mb-4">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mr-3">
                        <span className="text-white font-bold">{day.day}</span>
                      </div>
                      <h4 className="text-lg font-semibold text-white">{day.title}</h4>
                    </div>

                    {/* Activities */}
                    <div className="space-y-3 mb-4">
                      {day.activities?.map((activity, actIdx) => (
                        <div key={actIdx} className="flex items-start">
                          <div className="bg-blue-500/20 rounded-lg px-3 py-1 mr-3 min-w-[80px] text-center">
                            <span className="text-blue-400 text-sm font-medium">{activity.time}</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-medium">{activity.activity}</p>
                            <p className="text-slate-400 text-sm">{activity.description}</p>
                            {activity.duration && (
                              <p className="text-slate-500 text-xs mt-1">Duration: {activity.duration}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Meals */}
                    {day.meals && (
                      <div className="bg-slate-700/50 rounded-lg p-3 mb-3">
                        <p className="text-slate-400 text-sm mb-2">🍽️ Meals:</p>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          {day.meals.breakfast && <div className="text-slate-300"><span className="font-medium">Breakfast:</span> {day.meals.breakfast}</div>}
                          {day.meals.lunch && <div className="text-slate-300"><span className="font-medium">Lunch:</span> {day.meals.lunch}</div>}
                          {day.meals.dinner && <div className="text-slate-300"><span className="font-medium">Dinner:</span> {day.meals.dinner}</div>}
                        </div>
                      </div>
                    )}

                    {/* Tips */}
                    {day.tips && day.tips.length > 0 && (
                      <div className="flex items-start">
                        <span className="text-yellow-400 mr-2">💡</span>
                        <div className="text-slate-300 text-sm">
                          {day.tips.map((tip, tipIdx) => (
                            <p key={tipIdx}>{tip}</p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Packing List */}
              {itinerary.packingList && itinerary.packingList.length > 0 && (
                <div className="bg-purple-500/10 rounded-xl p-5 border border-purple-500/20">
                  <h4 className="text-lg font-semibold text-white mb-3 flex items-center">
                    🎒 Packing List
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {itinerary.packingList.map((item, index) => (
                      <div key={index} className="flex items-center text-slate-300 text-sm">
                        <span className="text-purple-400 mr-2">•</span>
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Local Tips */}
              {itinerary.localTips && itinerary.localTips.length > 0 && (
                <div className="bg-green-500/10 rounded-xl p-5 border border-green-500/20">
                  <h4 className="text-lg font-semibold text-white mb-3 flex items-center">
                    💡 Local Tips
                  </h4>
                  <ul className="space-y-2">
                    {itinerary.localTips.map((tip, index) => (
                      <li key={index} className="flex items-start text-slate-300 text-sm">
                        <span className="text-green-400 mr-2">✓</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Close Button */}
              <button
                onClick={() => setShowItinerary(false)}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-700 transition-colors"
              >
                Close Itinerary
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
