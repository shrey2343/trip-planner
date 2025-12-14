import User from "../models/User.js";
import jwt from 'jsonwebtoken'
import { config } from "../config/config.js";
import { inMemoryDB } from "../config/db.js";

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRES }
  );
};

export const createUser = async (req, res) => {
  try {
    const { name, email, password, role = "user" } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const getAllUsers = async (req, res) => {
  try {
    let users;
    try {
      users = await User.find();
    } catch (error) {
      // MongoDB not available, get from in-memory
      users = inMemoryDB.users;
    }
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const getUserById = async (req, res) => {
  try {
    let user;
    try {
      user = await User.findById(req.params.id);
    } catch (error) {
      // MongoDB not available, get from in-memory
      user = inMemoryDB.users.find(u => u._id === req.params.id);
    }

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    let user;
    try {
      user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    } catch (error) {
      // MongoDB not available, update in in-memory
      const index = inMemoryDB.users.findIndex(u => u._id === req.params.id);
      if (index !== -1) {
        inMemoryDB.users[index] = { ...inMemoryDB.users[index], ...req.body, updatedAt: new Date() };
        user = inMemoryDB.users[index];
      }
    }

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, message: "User updated", data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const deleteUser = async (req, res) => {
  try {
    let user;
    try {
      user = await User.findByIdAndDelete(req.params.id);
    } catch (error) {
      // MongoDB not available, delete from in-memory
      const index = inMemoryDB.users.findIndex(u => u._id === req.params.id);
      if (index !== -1) {
        user = inMemoryDB.users[index];
        inMemoryDB.users.splice(index, 1);
      }
    }

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, message: "User deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    let existingUser = null;
    try {
      existingUser = await User.findOne({ email });
    } catch (error) {
      // MongoDB not available, check in-memory
      existingUser = inMemoryDB.users.find(u => u.email === email);
    }

    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    // Create new user
    let user = null;
    try {
      user = await User.create({ name, email, password });
    } catch (error) {
      // MongoDB not available, create in in-memory
      const bcrypt = await import('bcryptjs');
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

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// export const loginUser = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ error: "Invalid credentials" });

//     const isMatch = await user.comparePassword(password);
//     if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

//     const token = generateToken(user);

//     res.json({
//       success: true,
//       message: "Login successful",
//       token,
//       user: { id: user._id, name: user.name, email: user.email, role: user.role }
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// };

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Try to find user in MongoDB first, then in-memory database
    let user = null;
    try {
      user = await User.findOne({ email });
    } catch (error) {
      // MongoDB not available, check in-memory
      user = inMemoryDB.users.find(u => u.email === email);
    }

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    // Check password
    let isMatch = false;
    try {
      isMatch = await user.comparePassword(password);
    } catch (error) {
      // MongoDB not available, compare manually
      const bcrypt = await import('bcryptjs');
      isMatch = await bcrypt.compare(password, user.password);
    }

    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
