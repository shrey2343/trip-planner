import mongoose from "mongoose";

const tripSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Trip title is required"],
    trim: true,
    minlength: [3, "Title must be at least 3 characters"],
    maxlength: [100, "Title cannot be more than 100 characters"]
  },
  destination: {
    type: String,
    required: [true, "Destination is required"],
    trim: true,
    minlength: [2, "Destination must be at least 2 characters"],
    maxlength: [100, "Destination cannot be more than 100 characters"]
  },
  startDate: {
    type: Date,
    required: [true, "Start date is required"]
  },
  endDate: {
    type: Date,
    required: [true, "End date is required"]
  },
  budget: {
    type: Number,
    min: [0, "Budget cannot be negative"]
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, "Description cannot be more than 1000 characters"]
  },
  activities: {
    type: String,
    trim: true,
    maxlength: [500, "Activities cannot be more than 500 characters"]
  },
  accommodation: {
    type: String,
    trim: true,
    maxlength: [100, "Accommodation cannot be more than 100 characters"]
  },
  transportation: {
    type: String,
    trim: true,
    maxlength: [100, "Transportation cannot be more than 100 characters"]
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['draft', 'confirmed', 'cancelled', 'completed'],
    default: 'draft'
  }
}, {
  timestamps: true
});

const Trip = mongoose.model("Trip", tripSchema);
export default Trip;
