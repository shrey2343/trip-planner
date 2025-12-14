import axios from "axios";

// Create axios instance with base configuration
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (data) => API.post("/auth/login", data),
  register: (data) => API.post("/auth/register", data),
  googleAuth: (token) => API.post("/auth/google", { token }),
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

// Trip APIs
export const tripAPI = {
  createTrip: (data) => API.post("/trips", data),
  getTrips: () => API.get("/trips"),
  getTripById: (id) => API.get(`/trips/${id}`),
  updateTrip: (id, data) => API.put(`/trips/${id}`, data),
  deleteTrip: (id) => API.delete(`/trips/${id}`),
};

// User APIs
export const userAPI = {
  getProfile: () => API.get("/users/profile"),
  updateProfile: (data) => API.put("/users/profile", data),
  deleteAccount: () => API.delete("/users/profile"),
};

// Destination APIs
export const destinationAPI = {
  getDestinations: (params = {}) => API.get("/destinations", { params }),
  getPopularDestinations: () => API.get("/destinations/popular"),
  getDestinationById: (id) => API.get(`/destinations/${id}`),
  createDestination: (data) => API.post("/destinations", data),
  updateDestination: (id, data) => API.put(`/destinations/${id}`, data),
  deleteDestination: (id) => API.delete(`/destinations/${id}`),
};

// Expense APIs
export const expenseAPI = {
  getExpenses: () => API.get("/expenses"),
  getExpensesByTrip: (tripId) => API.get(`/expenses/trip/${tripId}`),
  getExpenseStats: () => API.get("/expenses/stats"),
  getExpenseById: (id) => API.get(`/expenses/${id}`),
  createExpense: (data) => API.post("/expenses", data),
  updateExpense: (id, data) => API.put(`/expenses/${id}`, data),
  deleteExpense: (id) => API.delete(`/expenses/${id}`),
};

// Profile APIs
export const profileAPI = {
  getProfile: () => API.get("/profiles"),
  getProfileStats: () => API.get("/profiles/stats"),
  updateProfile: (data) => API.put("/profiles", data),
  updateTravelPreferences: (data) => API.put("/profiles/preferences", data),
  deleteProfile: () => API.delete("/profiles"),
};

// Payment API (Legacy)
export const paymentAPI = {
  createPaymentIntent: (data) => API.post("/payments/create-intent", data),
  confirmPayment: (data) => API.post("/payments/confirm", data),
  getPaymentHistory: (params) => API.get("/payments/history", { params }),
};

// Razorpay API (New Simplified Integration)
export const razorpayAPI = {
  createOrder: (amount) => API.post("/payment/order", { amount }),
  verifyPayment: (data) => API.post("/payment/verify", data),
  getPaymentDetails: (paymentId) => API.get(`/payment/${paymentId}`),
};

// Admin API
export const adminAPI = {
  // Dashboard
  getDashboardStats: () => API.get("/admin/dashboard"),
  
  // User management
  getAllUsers: (params) => API.get("/admin/users", { params }),
  deleteUser: (userId) => API.delete(`/admin/users/${userId}`),
  updateUserRole: (userId, role) => API.put(`/admin/users/${userId}/role`, { role }),
  
  // Trip management
  getAllTrips: (params) => API.get("/admin/trips", { params }),
  
  // Booking management
  getAllBookings: (params) => API.get("/admin/bookings", { params }),
  updateBookingStatus: (bookingId, status) => API.put(`/admin/bookings/${bookingId}/status`, { status }),
  
  // Payment management
  getAllPayments: (params) => API.get("/admin/payments", { params }),
  
  // Destination management
  getAllDestinations: (params) => API.get("/admin/destinations", { params }),
  createDestination: (data) => API.post("/admin/destinations", data),
  updateDestination: (destinationId, data) => API.put(`/admin/destinations/${destinationId}`, data),
  deleteDestination: (destinationId) => API.delete(`/admin/destinations/${destinationId}`),
  
  // Expense management
  getAllExpenses: (params) => API.get("/admin/expenses", { params }),
  
  // Reports
  getReports: (params) => API.get("/admin/reports", { params }),
};

// AI API
export const aiAPI = {
  getTripSuggestions: (description) => API.post("/ai/suggestions", { description }),
  getBudgetEstimate: (destination, duration, preferences) => 
    API.post("/ai/budget-estimate", { destination, duration, preferences }),
  getItinerary: (destination, duration, interests) =>
    API.post("/ai/itinerary", { destination, duration, interests }),
  chat: (message, context) =>
    API.post("/ai/chat", { message, context }),
  categorizeExpense: (description, amount) =>
    API.post("/ai/categorize-expense", { description, amount }),
  optimizeBudget: (currentExpenses, totalBudget, remainingDays) =>
    API.post("/ai/optimize-budget", { currentExpenses, totalBudget, remainingDays }),
  checkAIService: () => API.get("/ai/status"),
};

// Test connection
export const testConnection = () => API.get("/test");

export default API;
