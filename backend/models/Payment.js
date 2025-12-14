import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  order_id: {
    type: String,
    required: true,
    unique: true
  },
  payment_id: {
    type: String,
    unique: true,
    sparse: true // Allows null values but ensures uniqueness when present
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    required: true,
    default: 'INR'
  },
  status: {
    type: String,
    enum: ['created', 'attempted', 'captured', 'failed', 'refunded'],
    default: 'created'
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  destination: {
    name: String,
    id: String,
    basePrice: Number
  },
  customer_details: {
    fullName: String,
    email: String,
    phone: String,
    country: String
  },
  booking: {
    id: String,
    travelDate: Date,
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending'
    }
  },
  razorpay_signature: String,
  refund_details: {
    refund_id: String,
    amount: Number,
    reason: String,
    processed_at: Date
  },
  metadata: {
    receipt: String,
    notes: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes for better query performance
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ order_id: 1 });
paymentSchema.index({ payment_id: 1 });
paymentSchema.index({ status: 1 });

// Virtual for formatted amount
paymentSchema.virtual('formatted_amount').get(function() {
  return (this.amount / 100).toFixed(2);
});

// Method to check if payment is successful
paymentSchema.methods.isSuccessful = function() {
  return this.status === 'captured';
};

// Method to check if payment can be refunded
paymentSchema.methods.canRefund = function() {
  return this.status === 'captured' && !this.refund_details;
};

// Static method to get payment statistics
paymentSchema.statics.getStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' }
      }
    }
  ]);
  
  return stats.reduce((acc, stat) => {
    acc[stat._id] = {
      count: stat.count,
      totalAmount: stat.totalAmount
    };
    return acc;
  }, {});
};

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
