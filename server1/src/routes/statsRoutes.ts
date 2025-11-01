import { Router } from "express";
import * as statsController from "@/controllers/statsController";
import { protect } from "@/middleware/authMiddleware";

const router = Router();

// Public routes (optional auth for view tracking)
router.post("/track/view", statsController.trackView);
router.get("/stats/:entityType/:entityId", statsController.getStats);
router.get("/popular/:entityType", statsController.getPopularContent);
router.get("/top-rated/:entityType", statsController.getTopRatedContent);
router.get("/engaging/:entityType", statsController.getMostEngagingContent);

// Protected routes (require authentication)
router.use(protect);

router.post("/track/completion", statsController.trackCompletion);
router.post("/quiz/attempt", statsController.recordQuizAttempt);
router.get("/user/activity", statsController.getUserActivity);
router.get("/user/stats", statsController.getUserStats);
router.get("/user/progress", statsController.getUserProgress);
router.get("/user/patterns", statsController.getLearningPatterns);
router.get("/user/streak", statsController.updateStreak);

// Analytics routes
router.get(
  "/analytics/rating/:entityType/:entityId",
  statsController.getRatingAnalytics
);
router.get(
  "/analytics/engagement/:entityType/:entityId",
  statsController.getEngagementMetrics
);
router.get(
  "/analytics/timeseries/:entityType/:entityId",
  statsController.getTimeSeriesData
);

// Admin only routes
router.get("/platform/analytics", statsController.getPlatformAnalytics);

export default router;
