import express from "express";
const router = express.Router();
import {
  getUserProfile,
  updateUserProfile,
  updatePassword,
  updateUserRole,
  updateUser,
  getUserStats,
  getUsers,
} from "../controllers/userController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

// @route   GET /api/users/me
// @desc    Get user profile
// @access  Private

router.get("/", protect, authorize(["admin"]), getUsers);
router.get("/me", protect, getUserProfile);
router.get("stats", getUserStats);
router.put("/:id", protect, authorize(["admin"]), updateUser);
router.patch("/", protect, authorize(["admin"]), updateUserRole);

// @route   PUT /api/users/me
// @desc    Update user profile
// @access  Private
router.put("/me", updateUserProfile);

// @route   PUT /api/users/me/password
// @desc    Update user password
// @access  Private
router.put("/me/password", protect, updatePassword);

export default router;
