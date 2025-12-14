import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  booking_id: {
    type: String,
    required: true,
    unique: true
  },
  payment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  destination: {
    name: {
      type: String,
      required: true
    },
    id: String,
    basePrice: Number,
    description: String,
    image: String
  },
  travel_details: {
    travelDate: {
      type: Date,
      required: true
    },
    duration: {
      type: String,
      default: '7 Days, 6 Nights'
    },
    travelers: {
      adults: {
        type: Number,
        default: 2
      },
      children: {
        type: Number,
        default: 0
      }
    }
  },
  customer_details: {
    fullName: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    country: {
      type: String,
      default: 'India'
    }
  },
  pricing: {
    basePrice: Number,
    taxes: Number,
    serviceFee: Number,
    totalAmount: Number,
    currency: {
      type: String,
      default: 'INR'
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  cancellation: {
    cancelled_at: Date,
    reason: String,
    refund_amount: Number,
    refund_status: {
      type: String,
      enum: ['pending', 'processed', 'failed']
    }
  },
  special_requests: String,
  notes: String
}, {
  timestamps: true
});

// Indexes
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ booking_id: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ 'travel_details.travelDate': 1 });

// Virtual for formatted travel date
bookingSchema.virtual('formatted_travel_date').get(function() {
  return this.travel_details.travelDate.toLocaleDateString('en-IN');
});

// Method to check if booking can be cancelled
bookingSchema.methods.canCancel = function() {
  const now = new Date();
  const travelDate = new Date(this.travel_details.travelDate);
  const daysUntilTravel = Math.ceil((travelDate - now) / (1000 * 60 * 60 * 24));
  
  return this.status === 'confirmed' && daysUntilTravel > 7;
};

// Method to calculate cancellation fee
bookingSchema.methods.getCancellationFee = function() {
  if (!this.canCancel()) return this.pricing.totalAmount;
  
  const now = new Date();
  const travelDate = new Date(this.travel_details.travelDate);
  const daysUntilTravel = Math.ceil((travelDate - now) / (1000 * 60 * 60 * 24));
  
  if (daysUntilTravel > 30) return 0; // No fee
  if (daysUntilTravel > 14) return this.pricing.totalAmount * 0.1; // 10% fee
  if (daysUntilTravel > 7) return this.pricing.totalAmount * 0.25; // 25% fee
  return this.pricing.totalAmount * 0.5; // 50% fee
};

// Static method to get booking statistics
bookingSchema.statics.getStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$pricing.totalAmount' }
      }
    }
  ]);
  
  return stats.reduce((acc, stat) => {
    acc[stat._id] = {
      count: stat.count,
      totalValue: stat.totalValue
    };
    return acc;
  }, {});
};

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
