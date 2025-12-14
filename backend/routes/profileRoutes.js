import express from "express";
import {
  createOrUpdateProfile,
  getUserProfile,
  getProfileStats,
  updateTravelPreferences,
  deleteProfile
} from "../controllers/profileController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get("/", getUserProfile);
router.get("/stats", getProfileStats);
router.post("/", createOrUpdateProfile);
router.put("/", createOrUpdateProfile);
router.put("/preferences", updateTravelPreferences);
router.delete("/", deleteProfile);

export default router;
