import express from "express";
import { register, login, googleAuth } from "../controllers/authController.js";

const router = express.Router();

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Google OAuth
router.post("/google", googleAuth);

export default router;
