import { Router } from "express";
import {
  createQuizResult,
  getQuizResult,
  getUserQuizResults,
  getQuizResults,
  getUserQuizStats,
  getQuizAnalytics,
  getPerformanceAnalysis,
  getMyQuizStats,
  getMyQuizResults,
  getQuizLeaderboard,
} from "./quiz-result.controller";
import { protect, authorize } from "@/middleware/authMiddleware";

const router = Router();

// Public routes
router.get("/quiz/:quizId/analytics", getQuizAnalytics);
router.get("/quiz/:quizId/leaderboard", getQuizLeaderboard);

// Protected routes (require authentication)
router.use(protect);

router.get("/my/stats", getMyQuizStats);
router.get("/my/results", getMyQuizResults);
router.get("/:id", getQuizResult);
router.get("/:id/analysis", getPerformanceAnalysis);
router.get("/user/:userId/results", getUserQuizResults);
router.get("/user/:userId/stats", getUserQuizStats);

// Teacher/Admin only routes
router.post(
  "/",
  authorize(["teacher", "admin", "moderator"]),
  createQuizResult
);
router.get("/", authorize(["teacher", "admin", "moderator"]), getQuizResults);

export default router;
