import Profile from "../models/Profile.js";
import Trip from "../models/Trip.js";
import Expense from "../models/Expense.js";
import { inMemoryDB } from "../config/db.js";

// Create or Update Profile
export const createOrUpdateProfile = async (req, res) => {
  try {
    let profile;
    try {
      profile = await Profile.findOneAndUpdate(
        { user: req.user._id },
        { ...req.body, user: req.user._id },
        { new: true, upsert: true }
      );
    } catch (error) {
      // MongoDB not available, use in-memory
      const existingIndex = inMemoryDB.profiles.findIndex(p => p.user === req.user._id);
      if (existingIndex !== -1) {
        inMemoryDB.profiles[existingIndex] = { 
          ...inMemoryDB.profiles[existingIndex], 
          ...req.body, 
          updatedAt: new Date() 
        };
        profile = inMemoryDB.profiles[existingIndex];
      } else {
        profile = {
          _id: Date.now().toString(),
          ...req.body,
          user: req.user._id,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        inMemoryDB.profiles.push(profile);
      }
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: profile
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Get User Profile
export const getUserProfile = async (req, res) => {
  try {
    let profile;
    try {
      profile = await Profile.findOne({ user: req.user._id }).populate("user", "name email");
    } catch (error) {
      // MongoDB not available, get from in-memory
      profile = inMemoryDB.profiles.find(p => p.user === req.user._id);
    }

    if (!profile) {
      // Create default profile if doesn't exist
      const defaultProfile = {
        _id: Date.now().toString(),
        user: req.user._id,
        fullName: req.user.name,
        travelPreferences: {
          budget: 'medium',
          accommodation: 'hotel',
          transportation: 'flight',
          activities: ['sightseeing', 'food']
        },
        stats: {
          totalTrips: 0,
          countriesVisited: 0,
          totalSpent: 0,
          favoriteSeason: 'Summer'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      try {
        profile = await Profile.create(defaultProfile);
      } catch (error) {
        inMemoryDB.profiles.push(defaultProfile);
        profile = defaultProfile;
      }
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Profile Statistics
export const getProfileStats = async (req, res) => {
  try {
    let trips, expenses;
    try {
      trips = await Trip.find({ createdBy: req.user._id });
      expenses = await Expense.find({ user: req.user._id });
    } catch (error) {
      // MongoDB not available, get from in-memory
      trips = inMemoryDB.trips.filter(t => t.createdBy === req.user._id);
      expenses = inMemoryDB.expenses.filter(e => e.user === req.user._id);
    }

    const stats = {
      totalTrips: trips.length,
      countriesVisited: [...new Set(trips.map(trip => trip.destination.split(',')[1]?.trim()))].length,
      totalSpent: expenses.reduce((sum, exp) => sum + exp.amount, 0),
      favoriteSeason: 'Summer' // Could be calculated based on trip dates
    };

    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Travel Preferences
export const updateTravelPreferences = async (req, res) => {
  try {
    let profile;
    try {
      profile = await Profile.findOneAndUpdate(
        { user: req.user._id },
        { travelPreferences: req.body },
        { new: true, upsert: true }
      );
    } catch (error) {
      // MongoDB not available, update in-memory
      const existingIndex = inMemoryDB.profiles.findIndex(p => p.user === req.user._id);
      if (existingIndex !== -1) {
        inMemoryDB.profiles[existingIndex].travelPreferences = req.body;
        inMemoryDB.profiles[existingIndex].updatedAt = new Date();
        profile = inMemoryDB.profiles[existingIndex];
      } else {
        profile = {
          _id: Date.now().toString(),
          user: req.user._id,
          travelPreferences: req.body,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        inMemoryDB.profiles.push(profile);
      }
    }

    res.status(200).json({ success: true, message: "Travel preferences updated", data: profile });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Delete Profile
export const deleteProfile = async (req, res) => {
  try {
    try {
      await Profile.findOneAndDelete({ user: req.user._id });
    } catch (error) {
      // MongoDB not available, delete from in-memory
      const index = inMemoryDB.profiles.findIndex(p => p.user === req.user._id);
      if (index !== -1) {
        inMemoryDB.profiles.splice(index, 1);
      }
    }

    res.status(200).json({ success: true, message: "Profile deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
