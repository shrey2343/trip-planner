import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';
import { 
  getDashboardStats,
  getAllUsers,
  getAllTrips,
  getAllBookings,
  getAllExpenses,
  getAllPayments,
  getAllDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
  updateBookingStatus,
  getReports,
  deleteUser,
  updateUserRole
} from '../controllers/adminController.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(requireAdmin);

// Dashboard statistics
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.delete('/users/:userId', deleteUser);
router.put('/users/:userId/role', updateUserRole);

// Trip management
router.get('/trips', getAllTrips);

// Booking management
router.get('/bookings', getAllBookings);
router.put('/bookings/:bookingId/status', updateBookingStatus);

// Payment management
router.get('/payments', getAllPayments);

// Destination management
router.get('/destinations', getAllDestinations);
router.post('/destinations', createDestination);
router.put('/destinations/:destinationId', updateDestination);
router.delete('/destinations/:destinationId', deleteDestination);

// Expense management
router.get('/expenses', getAllExpenses);

// Reports
router.get('/reports', getReports);

export default router;
