import { inMemoryDB } from '../config/db.js';

export const requireAdmin = async (req, res, next) => {
  try {
    console.log('=== Admin Middleware ===');
    console.log('User from auth middleware:', req.user);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user exists in database and has admin role
    const user = inMemoryDB.users.find(u => u._id === req.user._id || u._id === req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    console.log('Admin access granted for:', user.email);
    next();

  } catch (error) {
    console.error('Admin middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Admin verification failed',
      error: error.message
    });
  }
};
