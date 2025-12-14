import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, "Destination name is required"],
    trim: true,
    minlength: [2, "Destination name must have at least 2 characters"],
    maxlength: [100, "Destination name cannot exceed 100 characters"]
  },
  country: { 
    type: String, 
    required: [true, "Country is required"],
    trim: true
  },
  category: {
    type: String,
    enum: ['europe', 'asia', 'america', 'africa', 'oceania'],
    required: true
  },
  description: { 
    type: String,
    maxlength: [500, "Description cannot exceed 500 characters"],
    trim: true
  },
  highlights: [{
    type: String,
    trim: true
  }],
  bestTime: {
    type: String,
    trim: true
  },
  budget: {
    type: String,
    enum: ['$', '$$', '$$$', '$$$$'],
    default: '$$'
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 4.0
  },
  image: {
    type: String,
    trim: true
  },
  isPopular: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true  
});

const Destination = mongoose.model("Destination", destinationSchema);

export default Destination;
