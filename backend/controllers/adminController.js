import { inMemoryDB } from '../config/db.js';
import User from '../models/User.js';
import Trip from '../models/Trip.js';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import Expense from '../models/Expense.js';
import Destination from '../models/Destination.js';

// Get admin dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    console.log('=== Admin Dashboard Stats Request ===');
    
    // Get all users
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ role: 'user' });
    const adminUsers = await User.countDocuments({ role: 'admin' });

    // Get all trips
    const totalTrips = await Trip.countDocuments();
    const completedTrips = await Trip.countDocuments({ 
      endDate: { $lt: new Date() } 
    });
    const upcomingTrips = await Trip.countDocuments({ 
      startDate: { $gt: new Date() } 
    });

    // Get all expenses
    const expenseStats = await Expense.aggregate([
      {
        $group: {
          _id: null,
          totalExpenses: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);
    const totalExpenses = expenseStats[0]?.totalExpenses || 0;
    const avgExpensePerTrip = totalTrips > 0 ? totalExpenses / totalTrips : 0;

    // Get all bookings/payments
    const totalBookings = await Booking.countDocuments();
    const successfulBookings = await Booking.countDocuments({ status: 'confirmed' });
    
    const revenueStats = await Payment.aggregate([
      { $match: { status: 'captured' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' }
        }
      }
    ]);
    const totalRevenue = revenueStats[0]?.totalRevenue || 0;

    // Get recent activities
    const recentTrips = await Trip.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title destination startDate endDate createdAt');

    const recentBookings = await Booking.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('booking_id destination customer_details pricing status createdAt');

    const recentUsers = await User.find({ role: 'user' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email createdAt');

    // Get monthly revenue data for charts
    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'captured' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    // Get popular destinations
    const popularDestinations = await Booking.aggregate([
      {
        $group: {
          _id: '$destination.name',
          bookings: { $sum: 1 },
          revenue: { $sum: '$pricing.totalAmount' }
        }
      },
      { $sort: { bookings: -1 } },
      { $limit: 5 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalUsers,
          activeUsers,
          adminUsers,
          totalTrips,
          completedTrips,
          upcomingTrips,
          totalBookings,
          successfulBookings,
          totalRevenue: totalRevenue / 100, // Convert from paise to rupees
          totalExpenses,
          avgExpensePerTrip
        },
        recent: {
          trips: recentTrips,
          bookings: recentBookings,
          users: recentUsers
        },
        analytics: {
          monthlyRevenue: monthlyRevenue.map(item => ({
            month: `${item._id.year}-${item._id.month.toString().padStart(2, '0')}`,
            revenue: item.revenue / 100,
            count: item.count
          })),
          popularDestinations
        }
      }
    });

  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
};

// Get all users (admin only)
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', role = '' } = req.query;
    
    // Build query
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) {
      query.role = role;
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    // Get user statistics
    const userStats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        total,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / limit),
          total_items: total,
          items_per_page: parseInt(limit)
        },
        stats: userStats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {})
      }
    });

  } catch (error) {
    console.error('Error fetching all users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

// Get all trips (admin only)
const getAllTrips = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status = '' } = req.query;
    
    // Build query
    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { destination: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) {
      if (status === 'completed') {
        query.endDate = { $lt: new Date() };
      } else if (status === 'upcoming') {
        query.startDate = { $gt: new Date() };
      } else if (status === 'active') {
        query.startDate = { $lte: new Date() };
        query.endDate = { $gte: new Date() };
      }
    }

    const trips = await Trip.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Trip.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        trips,
        total,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / limit),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error fetching all trips:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch trips',
      error: error.message
    });
  }
};

// Get all bookings/payments (admin only)
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status = '' } = req.query;
    
    // Build query
    const query = {};
    if (search) {
      query.$or = [
        { booking_id: { $regex: search, $options: 'i' } },
        { 'destination.name': { $regex: search, $options: 'i' } },
        { 'customer_details.fullName': { $regex: search, $options: 'i' } },
        { 'customer_details.email': { $regex: search, $options: 'i' } }
      ];
    }
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('user', 'name email')
      .populate('payment', 'order_id payment_id status amount')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    // Get revenue statistics
    const revenueStats = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$pricing.totalAmount' },
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        bookings,
        total,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / limit),
          total_items: total,
          items_per_page: parseInt(limit)
        },
        totalRevenue: revenueStats[0]?.totalRevenue || 0
      }
    });

  } catch (error) {
    console.error('Error fetching all bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

// Get all expenses (admin only)
const getAllExpenses = async (req, res) => {
  try {
    const expenses = inMemoryDB.expenses || [];
    
    // Add user and trip details to expenses
    const expensesWithDetails = expenses.map(expense => {
      const user = inMemoryDB.users.find(u => u._id === expense.user);
      const trip = inMemoryDB.trips.find(t => t._id === expense.trip);
      return {
        ...expense,
        user: user ? { name: user.name, email: user.email } : null,
        trip: trip ? { title: trip.title, destination: trip.destination } : null
      };
    });

    res.status(200).json({
      success: true,
      data: {
        expenses: expensesWithDetails,
        total: expensesWithDetails.length,
        totalAmount: expenses.reduce((sum, expense) => sum + expense.amount, 0)
      }
    });

  } catch (error) {
    console.error('Error fetching all expenses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch expenses',
      error: error.message
    });
  }
};

// Delete user (admin only)
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const userIndex = inMemoryDB.users.findIndex(user => user._id === userId);
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow admin to delete themselves
    if (inMemoryDB.users[userIndex].role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin user'
      });
    }

    // Remove user
    inMemoryDB.users.splice(userIndex, 1);

    // Remove user's trips
    inMemoryDB.trips = inMemoryDB.trips.filter(trip => trip.createdBy !== userId);

    // Remove user's expenses
    inMemoryDB.expenses = inMemoryDB.expenses.filter(expense => expense.user !== userId);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
};

// Update user role (admin only)
const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be "user" or "admin"'
      });
    }

    const user = inMemoryDB.users.find(u => u._id === userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.role = role;
    user.updatedAt = new Date();

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });

  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user role',
      error: error.message
    });
  }
};

// Get all payments (admin only)
const getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status = '' } = req.query;
    
    // Build query
    const query = {};
    if (search) {
      query.$or = [
        { order_id: { $regex: search, $options: 'i' } },
        { payment_id: { $regex: search, $options: 'i' } },
        { 'destination.name': { $regex: search, $options: 'i' } },
        { 'customer_details.fullName': { $regex: search, $options: 'i' } },
        { 'customer_details.email': { $regex: search, $options: 'i' } }
      ];
    }
    if (status) {
      query.status = status;
    }

    const payments = await Payment.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        payments,
        total,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / limit),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error fetching all payments:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments',
      error: error.message
    });
  }
};

// Get all destinations (admin only)
const getAllDestinations = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    
    // Build query
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const destinations = await Destination.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Destination.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        destinations,
        total,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / limit),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error fetching all destinations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch destinations',
      error: error.message
    });
  }
};

// Create destination (admin only)
const createDestination = async (req, res) => {
  try {
    const { name, description, location, basePrice, image, features } = req.body;

    const destination = new Destination({
      name,
      description,
      location,
      basePrice,
      image,
      features: features || []
    });

    await destination.save();

    res.status(201).json({
      success: true,
      message: 'Destination created successfully',
      data: { destination }
    });

  } catch (error) {
    console.error('Error creating destination:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create destination',
      error: error.message
    });
  }
};

// Update destination (admin only)
const updateDestination = async (req, res) => {
  try {
    const { destinationId } = req.params;
    const updateData = req.body;

    const destination = await Destination.findByIdAndUpdate(
      destinationId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Destination updated successfully',
      data: { destination }
    });

  } catch (error) {
    console.error('Error updating destination:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update destination',
      error: error.message
    });
  }
};

// Delete destination (admin only)
const deleteDestination = async (req, res) => {
  try {
    const { destinationId } = req.params;

    const destination = await Destination.findByIdAndDelete(destinationId);

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Destination deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting destination:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete destination',
      error: error.message
    });
  }
};

// Update booking status (admin only)
const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be pending, confirmed, cancelled, or completed'
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { status },
      { new: true }
    ).populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking status',
      error: error.message
    });
  }
};

// Get admin reports
const getReports = async (req, res) => {
  try {
    const { type = 'revenue', period = 'month' } = req.query;
    
    let reportData = {};

    if (type === 'revenue') {
      // Revenue report
      const matchStage = {};
      if (period === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        matchStage.createdAt = { $gte: weekAgo };
      } else if (period === 'month') {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        matchStage.createdAt = { $gte: monthAgo };
      } else if (period === 'year') {
        const yearAgo = new Date();
        yearAgo.setFullYear(yearAgo.getFullYear() - 1);
        matchStage.createdAt = { $gte: yearAgo };
      }

      reportData = await Payment.aggregate([
        { $match: { ...matchStage, status: 'captured' } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              day: { $dayOfMonth: '$createdAt' }
            },
            revenue: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
      ]);
    } else if (type === 'users') {
      // User growth report
      reportData = await User.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);
    }

    res.status(200).json({
      success: true,
      data: {
        type,
        period,
        reportData
      }
    });

  } catch (error) {
    console.error('Error generating reports:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate reports',
      error: error.message
    });
  }
};

export {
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
};
