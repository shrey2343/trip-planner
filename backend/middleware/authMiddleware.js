import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { config } from "../config/config.js";
import { inMemoryDB } from "../config/db.js";

export const protect = async (req, res, next) => {
  let token;

  console.log('=== Auth Middleware ===');
  console.log('Authorization header:', req.headers.authorization);

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      console.log('Token extracted:', token);

      // verify jwt
      const decoded = jwt.verify(token, config.JWT_SECRET);
      console.log('Token decoded:', decoded);

      // Try to find user in MongoDB first, then in-memory database
      try {
        req.user = await User.findById(decoded.id).select("-password");
        console.log('User found in MongoDB:', req.user ? 'Yes' : 'No');
      } catch (error) {
        console.log('MongoDB error, checking in-memory database');
        // MongoDB not available, check in-memory database
        req.user = inMemoryDB.users.find(user => user._id === decoded.id);
        if (req.user) {
          // Remove password from in-memory user object
          const { password, ...userWithoutPassword } = req.user;
          req.user = userWithoutPassword;
          console.log('User found in in-memory database:', req.user);
        }
      }

      if (!req.user) {
        console.log('User not found in any database');
        return res.status(401).json({ message: "User not found" });
      }

      console.log('User authenticated successfully, proceeding to next middleware');
      return next(); // yaha pe return karna zaroori hai
    } catch (error) {
      console.error("JWT Error:", error.message);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  // agar token hi nahi bheja gaya
  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

