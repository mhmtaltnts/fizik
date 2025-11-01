import { Router } from "express";
import {
  createReview,
  approveReview,
  getReviews,
  getUserReviews,
  updateReview,
  deleteReview,
  getReviewStats,
  getPendingReviews,
  rejectReview,
} from "./review.controller";
import { protect, authorize } from "@/middleware/authMiddleware";

const router = Router();

// Public routes
router.get("/stats/:targetType/:targetId", getReviewStats);
router.get("/:targetType/:targetId", getReviews);

// Protected routes (require authentication)
router.use(protect);

router.post("/", createReview);
router.get("/user/reviews", getUserReviews);
router.put("/:id", updateReview);
router.delete("/:id", deleteReview);

// Admin only routes
router.get(
  "/admin/pending",
  authorize(["admin", "moderator"]),
  getPendingReviews
);
router.patch("/:id/approve", authorize(["admin", "moderator"]), approveReview);
router.delete("/:id/reject", authorize(["admin", "moderator"]), rejectReview);

export default router;
