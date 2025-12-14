import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: [true, "Trip reference is required"]
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, "User reference is required"]
  },
  amount: {
    type: Number,
    required: [true, "Amount is required"],
    min: [1, "Amount must be at least 1"] 
  },
  category: {
    type: String,
    enum: ['food', 'transport', 'accommodation', 'activities', 'shopping', 'other'],
    default: 'other'
  },
  description: {
    type: String,
    trim: true,
    maxlength: [200, "Description cannot exceed 200 characters"]
  },
  date: {
    type: Date,
    default: Date.now
  },
  currency: {
    type: String,
    default: 'INR'
  }
}, {
  timestamps: true
});

const Expense = mongoose.model("Expense", expenseSchema);

export default Expense;
