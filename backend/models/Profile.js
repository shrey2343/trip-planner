import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true 
  },
  fullName: {
    type: String,
    trim: true,
    minlength: [3, "Full name must be at least 3 characters"],
    maxlength: [100, "Full name cannot be more than 100 characters"]
  },
  phone: {
    type: String,
    trim: true,
    match: [/^\+?[\d\s-()]+$/, "Please provide a valid phone number"] 
  },
  location: {
    type: String,
    trim: true,
    maxlength: [100, "Location cannot exceed 100 characters"]
  },
  bio: {
    type: String,
    trim: true,
    maxlength: [500, "Bio cannot exceed 500 characters"]
  },
  travelPreferences: {
    budget: {
      type: String,
      enum: ['budget', 'medium', 'luxury'],
      default: 'medium'
    },
    accommodation: {
      type: String,
      enum: ['hostel', 'hotel', 'resort', 'apartment'],
      default: 'hotel'
    },
    transportation: {
      type: String,
      enum: ['flight', 'train', 'bus', 'car'],
      default: 'flight'
    },
    activities: [{
      type: String,
      enum: ['sightseeing', 'food', 'adventure', 'culture', 'nightlife', 'shopping']
    }]
  },
  stats: {
    totalTrips: {
      type: Number,
      default: 0
    },
    countriesVisited: {
      type: Number,
      default: 0
    },
    totalSpent: {
      type: Number,
      default: 0
    },
    favoriteSeason: {
      type: String,
      enum: ['Spring', 'Summer', 'Autumn', 'Winter'],
      default: 'Summer'
    }
  }
}, {
  timestamps: true 
});

const Profile = mongoose.model("Profile", profileSchema);

export default Profile;
