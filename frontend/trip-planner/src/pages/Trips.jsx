import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { tripAPI, authAPI, paymentAPI } from "../services/api";

export default function Trips() {
  const [user, setUser] = useState(null);
  const [trips, setTrips] = useState([]);
  const [bookedTrips, setBookedTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingTrip, setEditingTrip] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [deletingTripId, setDeletingTripId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [tripToDelete, setTripToDelete] = useState(null);
  
  // Auth modal states
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
      fetchTrips();
      fetchBookedTripsFromPayments();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchTrips = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await tripAPI.getTrips();
      if (response.data.success) {
        setTrips(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching trips:", err);
      setError("Failed to load trips");
    } finally {
      setLoading(false);
    }
  };

  // Additionally, derive booked trips from payment history
  const fetchBookedTripsFromPayments = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await paymentAPI.getPaymentHistory();
      if (response.data.success) {
        const bookedTripsData = response.data.data.payments
          .filter(p => p.status === 'captured')
          .map((payment) => ({
            _id: payment._id,
            title: `${payment.destination?.name || 'Destination'} Trip`,
            destination: payment.destination?.name || 'Unknown',
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            budget: payment.booking?.pricing?.totalAmount || payment.amount / 100,
            description: `Booked trip to ${payment.destination?.name || 'destination'}`,
            isBooked: true,
            createdAt: payment.createdAt
          }));
        setTrips((prev) => {
          // Merge without duplicates (by title + createdAt)
          const combined = [...prev];
          bookedTripsData.forEach(b => {
            if (!combined.some(t => t.title === b.title && t.createdAt === b.createdAt)) {
              combined.push(b);
            }
          });
          return combined;
        });
      }
    } catch (err) {
      // ignore silently if payments API not available
    }
  };

  // Booked trips fetching removed due to My Bookings removal

  const handleDelete = (trip) => {
    setTripToDelete(trip);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!tripToDelete) return;
    
    setDeletingTripId(tripToDelete._id);
    try {
      const response = await tripAPI.deleteTrip(tripToDelete._id);
      if (response.data.success) {
        alert("Trip deleted successfully!");
        fetchTrips();
      }
    } catch (err) {
      console.error("Error deleting trip:", err);
      alert("Failed to delete trip. Please try again.");
    } finally {
      setDeletingTripId(null);
      setShowDeleteConfirm(false);
      setTripToDelete(null);
    }
  };

  const handleEdit = (trip) => {
    setEditingTrip(trip);
    setShowEditForm(true);
  };

  const handleUpdateTrip = async (updatedTripData) => {
    try {
      const response = await tripAPI.updateTrip(editingTrip._id, updatedTripData);
      if (response.data.success) {
        alert("Trip updated successfully!");
        setShowEditForm(false);
        setEditingTrip(null);
        fetchTrips();
      }
    } catch (err) {
      console.error("Error updating trip:", err);
      alert("Failed to update trip. Please try again.");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // If user is not logged in, show auth options
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Welcome to TripPlanner! ✈️
            </h1>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              Plan your next adventure, track your trips, and discover amazing destinations
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Login Card */}
            <div className="bg-slate-800 rounded-2xl p-8 border border-slate-600 hover:border-blue-500 transition-all duration-300">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Welcome Back</h3>
              <p className="text-slate-300 mb-6">Sign in to access your trips and continue planning</p>
              <button 
                onClick={() => setShowLoginModal(true)}
                className="w-full bg-blue-500 text-white py-3 px-6 rounded-lg hover:bg-blue-600 transition-colors text-lg font-semibold"
              >
                Sign In
              </button>
            </div>

            {/* Register Card */}
            <div className="bg-slate-800 rounded-2xl p-8 border border-slate-600 hover:border-cyan-500 transition-all duration-300">
              <div className="w-20 h-20 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Join the Adventure</h3>
              <p className="text-slate-300 mb-6">Create your account and start planning amazing trips</p>
              <button 
                onClick={() => setShowRegisterModal(true)}
                className="w-full bg-cyan-500 text-white py-3 px-6 rounded-lg hover:bg-cyan-600 transition-colors text-lg font-semibold"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>

        {/* Login Modal */}
        {showLoginModal && (
          <LoginModal 
            onClose={() => setShowLoginModal(false)}
            onSuccess={(userData) => {
              setUser(userData);
              setShowLoginModal(false);
              fetchTrips();
            }}
          />
        )}

        {/* Register Modal */}
        {showRegisterModal && (
          <RegisterModal 
            onClose={() => setShowRegisterModal(false)}
            onSuccess={(userData) => {
              setUser(userData);
              setShowRegisterModal(false);
              fetchTrips();
            }}
          />
        )}
      </div>
    );
  }

  // Main trips page for logged in users
  return (
    <div className="min-h-screen bg-slate-900 pt-20">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Welcome back, {user?.name || 'Traveler'}! ✈️
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Plan your next adventure, track your trips, and discover amazing destinations
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-600 hover:border-blue-500 transition-all duration-300 hover:-translate-y-1">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 mx-auto">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Create New Trip</h3>
            <p className="text-slate-300 mb-4">Start planning your next adventure</p>
            <Link 
              to="/plan-trip"
              className="block w-full bg-blue-500 text-white py-3 px-4 rounded-lg hover:bg-blue-600 transition-colors text-center"
            >
              Plan Trip
            </Link>
          </div>

          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-600 hover:border-cyan-500 transition-all duration-300 hover:-translate-y-1">
            <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-2xl flex items-center justify-center mb-4 mx-auto">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Explore Destinations</h3>
            <p className="text-slate-300 mb-4">Discover amazing places</p>
            <Link 
              to="/destinations"
              className="block w-full bg-cyan-500 text-white py-3 px-4 rounded-lg hover:bg-cyan-600 transition-colors text-center"
            >
              Explore
            </Link>
          </div>

          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-600 hover:border-purple-500 transition-all duration-300 hover:-translate-y-1">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-4 mx-auto">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Track Expenses</h3>
            <p className="text-slate-300 mb-4">Keep track of your budget</p>
            <Link 
              to="/budget"
              className="block w-full bg-purple-500 text-white py-3 px-4 rounded-lg hover:bg-purple-600 transition-colors text-center"
            >
              Track Budget
            </Link>
          </div>
        </div>

        {/* Booked Trips Section */}
        {false && (
          <div className="bg-slate-800 rounded-2xl p-8 border border-slate-600 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Your Booked Trips
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[] .map((trip) => (
                <div key={trip._id} className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 rounded-xl p-6 border border-green-500/30 hover:border-green-400 transition-all duration-300 hover:-translate-y-1">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">{trip.title}</h3>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs text-green-400 bg-green-500/20 px-2 py-1 rounded-full border border-green-500/30">
                        {trip.destination}
                      </span>
                      <span className="text-xs text-green-300 bg-green-600/20 px-2 py-1 rounded-full">
                        Confirmed
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-slate-300">
                      <svg className="w-4 h-4 mr-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                    </div>
                    
                    {trip.budget && (
                      <div className="flex items-center text-sm text-slate-300">
                        <svg className="w-4 h-4 mr-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                        </svg>
                        ₹{trip.budget.toLocaleString()}
                      </div>
                    )}
                  </div>
                  
                  {trip.description && (
                    <p className="text-sm text-slate-400 mb-4 line-clamp-2">{trip.description}</p>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-green-300">Booking ID: {trip.bookingId}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Regular Trips Section */}
        <div className="bg-slate-800 rounded-2xl p-8 border border-slate-600">
          <h2 className="text-2xl font-bold text-white mb-6">Your Planned Trips</h2>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-300">Loading your trips...</p>
            </div>
          ) : trips.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip) => (
                <div key={trip._id} className="bg-slate-700 rounded-xl p-6 border border-slate-600 hover:border-blue-500 transition-all duration-300 hover:-translate-y-1">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">{trip.title}</h3>
                    <span className="text-xs text-slate-400 bg-slate-600 px-2 py-1 rounded-full">
                      {trip.destination}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-slate-300">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                    </div>
                    
                    {trip.budget && (
                      <div className="flex items-center text-sm text-slate-300">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                        </svg>
                        ₹{trip.budget.toLocaleString()}
                      </div>
                    )}
                  </div>
                  
                  {trip.description && (
                    <p className="text-sm text-slate-400 mb-4 line-clamp-2">{trip.description}</p>
                  )}
                  
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleEdit(trip)}
                      disabled={deletingTripId === trip._id}
                      className="text-xs bg-blue-500 text-white px-3 py-1 rounded-full hover:bg-blue-600 transition-colors disabled:opacity-50"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(trip)}
                      disabled={deletingTripId === trip._id}
                      className="text-xs bg-red-500 text-white px-3 py-1 rounded-full hover:bg-red-600 transition-colors disabled:opacity-50"
                    >
                      {deletingTripId === trip._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No trips planned yet</h3>
              <p className="text-slate-300 mb-6">Start your travel journey by creating your first trip!</p>
              <Link 
                to="/plan-trip" 
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-300"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Your First Trip
              </Link>
            </div>
          )}
        </div>

        {/* Stats Section */}
        <div className="mt-12 grid md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-6 text-white text-center">
            <div className="text-3xl font-bold mb-2">{trips.length + bookedTrips.length}</div>
            <div className="text-blue-100">Total Trips</div>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-6 text-white text-center">
            <div className="text-3xl font-bold mb-2">{bookedTrips.length}</div>
            <div className="text-green-100">Booked Trips</div>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white text-center">
            <div className="text-3xl font-bold mb-2">₹{(trips.reduce((sum, trip) => sum + (Number(trip.budget) || 0), 0) + bookedTrips.reduce((sum, trip) => sum + (Number(trip.budget) || 0), 0)).toLocaleString()}</div>
            <div className="text-purple-100">Total Budget</div>
          </div>
          <div className="bg-gradient-to-r from-pink-500 to-red-500 rounded-2xl p-6 text-white text-center">
            <div className="text-3xl font-bold mb-2">
              {[...trips, ...bookedTrips].reduce((sum, trip) => {
                if (trip.startDate && trip.endDate) {
                  const start = new Date(trip.startDate);
                  const end = new Date(trip.endDate);
                  const diffTime = Math.abs(end - start);
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                  return sum + diffDays;
                }
                return sum;
              }, 0)}
            </div>
            <div className="text-pink-100">Days Traveling</div>
          </div>
        </div>

        {/* Edit Trip Modal */}
        {showEditForm && editingTrip && (
          <EditTripModal
            trip={editingTrip}
            onClose={() => {
              setShowEditForm(false);
              setEditingTrip(null);
            }}
            onUpdate={handleUpdateTrip}
          />
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && tripToDelete && (
          <DeleteConfirmationModal
            trip={tripToDelete}
            onClose={() => {
              setShowDeleteConfirm(false);
              setTripToDelete(null);
            }}
            onConfirm={confirmDelete}
            loading={deletingTripId === tripToDelete._id}
          />
        )}
      </div>
    </div>
  );
}

// Login Modal Component
function LoginModal({ onClose, onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    
    try {
      const response = await authAPI.login({ email, password });
      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        onSuccess(response.data.user);
      } else {
        setError(response.data.message || "Login failed");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Sign In</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-2">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

// Register Modal Component
function RegisterModal({ onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const response = await authAPI.register({ name, email, password });
      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        onSuccess(response.data.user);
      } else {
        setError(response.data.message || "Registration failed");
      }
    } catch (err) {
      console.error("Register Error:", err);
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Create Account</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-2">Full Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-2">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-2">Confirm Password</label>
            <input 
              type="password" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-cyan-500 text-white py-2 px-4 rounded-lg hover:bg-cyan-600 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Creating account..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

// Edit Trip Modal Component
function EditTripModal({ trip, onClose, onUpdate }) {
  const [tripData, setTripData] = useState({
    title: trip.title || "",
    destination: trip.destination || "",
    startDate: trip.startDate ? new Date(trip.startDate).toISOString().split('T')[0] : "",
    endDate: trip.endDate ? new Date(trip.endDate).toISOString().split('T')[0] : "",
    budget: trip.budget || "",
    description: trip.description || "",
    activities: trip.activities || "",
    accommodation: trip.accommodation || "",
    transportation: trip.transportation || ""
  });

  const handleChange = (e) => {
    setTripData({
      ...tripData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(tripData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Edit Trip</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Trip Title *</label>
              <input
                type="text"
                name="title"
                value={tripData.title}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">Destination *</label>
              <input
                type="text"
                name="destination"
                value={tripData.destination}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Start Date *</label>
              <input
                type="date"
                name="startDate"
                value={tripData.startDate}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">End Date *</label>
              <input
                type="date"
                name="endDate"
                value={tripData.endDate}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">Budget (₹)</label>
            <input
              type="number"
              name="budget"
              value={tripData.budget}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">Description</label>
            <textarea
              name="description"
              value={tripData.description}
              onChange={handleChange}
              rows="3"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Update Trip
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-600 text-white py-2 px-4 rounded-lg hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Delete Confirmation Modal Component
function DeleteConfirmationModal({ trip, onClose, onConfirm, loading }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Confirm Deletion</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-lg text-slate-300 mb-6">
          Are you sure you want to delete the trip: <strong>{trip.title}</strong>? This action cannot be undone.
        </p>

        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 bg-slate-600 text-white py-2 px-4 rounded-lg hover:bg-slate-700 transition-colors"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors"
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete Trip"}
          </button>
        </div>
      </div>
    </div>
  );
}
