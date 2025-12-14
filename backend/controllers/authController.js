import jwt from "jsonwebtoken";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { config } from "../config/config.js";
import { inMemoryDB } from "../config/db.js";

// Simple Google OAuth verification (for development)
const verifyGoogleToken = async (token) => {
  try {
    // For development, we'll decode the JWT token manually
    // In production, you should use google-auth-library
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    
    const payload = JSON.parse(jsonPayload);
    
    // Basic validation
    if (!payload.email || !payload.sub) {
      throw new Error('Invalid token payload');
    }
    
    return payload;
  } catch (error) {
    console.error('Google token verification failed:', error);
    throw new Error('Invalid Google token');
  }
};

// Generate JWT
const generateToken = (id, email) => {
  return jwt.sign({ id, email }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES,
  });
};



// Google OAuth login/register
export const googleAuth = async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ 
        success: false, 
        message: "Google token is required" 
      });
    }

    // Verify Google token
    const googleUser = await verifyGoogleToken(token);
    const { email, name, picture, sub: googleId } = googleUser;
    
    console.log('Google user data:', { email, name, picture: !!picture, googleId });

    // Check if user already exists
    let user = null;
    try {
      user = await User.findOne({ email });
    } catch (error) {
      // MongoDB not available, check in-memory
      user = inMemoryDB.users.find(u => u.email === email);
    }

    if (!user) {
      // Create new user from Google data
      try {
        user = await User.create({
          name: name || email.split('@')[0],
          email,
          googleId,
          profilePicture: picture,
          isGoogleUser: true,
          password: undefined // No password for Google users
        });
      } catch (error) {
        // MongoDB not available, create in in-memory
        user = {
          _id: Date.now().toString(),
          name: name || email.split('@')[0],
          email,
          googleId,
          profilePicture: picture,
          isGoogleUser: true,
          role: "user",
          createdAt: new Date(),
          updatedAt: new Date()
        };
        inMemoryDB.users.push(user);
      }
    } else {
      // Update existing user with Google info if needed
      if (!user.googleId) {
        user.googleId = googleId;
        user.isGoogleUser = true;
        if (picture && !user.profilePicture) {
          user.profilePicture = picture;
        }
        
        try {
          await user.save();
        } catch (error) {
          // Update in-memory if MongoDB fails
          const memUser = inMemoryDB.users.find(u => u.email === email);
          if (memUser) {
            memUser.googleId = googleId;
            memUser.isGoogleUser = true;
            memUser.profilePicture = picture;
          }
        }
      }
    }

    const jwtToken = generateToken(user._id, user.email);

    res.status(200).json({
      success: true,
      token: jwtToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
        isGoogleUser: user.isGoogleUser
      }
    });

  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message || "Google authentication failed" 
    });
  }
};

// Register
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists (try MongoDB first, then in-memory)
    let user = null;
    try {
      user = await User.findOne({ email });
    } catch (error) {
      // MongoDB not available, check in-memory
      user = inMemoryDB.users.find(u => u.email === email);
    }

    // If MongoDB is connected but user not found, also check in-memory
    if (!user) {
      const mem = inMemoryDB.users.find(u => u.email === email);
      if (mem) user = mem;
    }

    if (user) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    // Create new user
    try {
      user = await User.create({ name, email, password });
    } catch (error) {
      // MongoDB not available, create in in-memory
      const hashedPassword = await bcrypt.hash(password, 10);
      user = {
        _id: Date.now().toString(),
        name,
        email,
        password: hashedPassword,
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemoryDB.users.push(user);
    }

    const token = generateToken(user._id, user.email);

    res.status(201).json({ 
      success: true, 
      token, 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Login
export const login = async (req, res) => {
  try {
    console.log("Login request body:", req.body);

    const { email, password } = req.body;
    
    // Find user by email (try MongoDB first)
    let user = null;
    try {
      user = await User.findOne({ email });
    } catch (error) {
      // MongoDB not available, check in-memory
      user = inMemoryDB.users.find(u => u.email === email);
    }

    // If MongoDB is connected but returned null, also check in-memory
    if (!user) {
      user = inMemoryDB.users.find(u => u.email === email);
    }

    console.log("User found:", user ? { id: user._id, email: user.email } : undefined);

    if (!user) {
      // In development, auto-provision a basic user for easier login
      if (config.NODE_ENV === 'development') {
        if (!email || !password || password.length < 6) {
          return res.status(400).json({ success: false, message: "User not found. In development, provide a valid email and password (min 6 chars)." });
        }
        const hashed = await bcrypt.hash(password, 10);
        user = {
          _id: Date.now().toString(),
          name: email.split('@')[0] || 'User',
          email,
          password: hashed,
          role: 'user',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        inMemoryDB.users.push(user);
        console.log('Dev mode: provisioned in-memory user for', email);
      } else {
        return res.status(400).json({ success: false, message: "User not found" });
      }
    }

    // Check password
    let isMatch = false;
    try {
      isMatch = await user.comparePassword(password);
    } catch (error) {
      // MongoDB not available or plain object user, compare manually
      isMatch = await bcrypt.compare(password, user.password);
    }

    console.log("Password match:", isMatch);

    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid password" });
    }

    const token = generateToken(user._id, user.email);
    
    res.status(200).json({ 
      success: true, 
      token, 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
