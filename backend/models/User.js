import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
    minlength: [3, "Name must be at least 3 characters"]
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    lowercase: true,
    unique: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"]
  },
  password: {
    type: String,
    required: function() {
      return !this.isGoogleUser; // Password only required for non-Google users
    },
    minlength: [6, "Password must be at least 6 characters"]
  },
  googleId: {
    type: String,
    sparse: true, // Allow multiple users with null googleId
    unique: true
  },
  isGoogleUser: {
    type: Boolean,
    default: false
  },
  profilePicture: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  }
}, {
  timestamps: true
});

userSchema.pre("save", async function (next) {
  // Only hash password if it's modified and user is not a Google user
  if (!this.isModified("password") || this.isGoogleUser) return next();
  
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparePassword = async function (password) {
  // Google users don't have passwords to compare
  if (this.isGoogleUser) {
    return false;
  }
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;

