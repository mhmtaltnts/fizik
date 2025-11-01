// routes/userProgress.routes.ts
import { Router } from "express";
import { UserProgressController } from "@/modules/user-progress/user-progress.controller";
import { protect as authMiddleware } from "@/middleware/authMiddleware";

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/progress - Get current user's progress
router.get("/", UserProgressController.getUserProgress);

// PUT /api/progress - Update user progress
router.put("/", UserProgressController.updateProgress);

// GET /api/progress/leaderboard - Get leaderboard
router.get("/leaderboard", UserProgressController.getLeaderboard);

// GET /api/progress/stats - Get detailed user statistics
router.get("/stats", UserProgressController.getUserStats);

// POST /api/progress/can-attempt-quiz - Check if user can attempt quiz
router.post("/can-attempt-quiz", UserProgressController.canAttemptQuiz);

export default router;
