import { Router } from "express";
import * as activityController from "./activity.controller";
import { protect } from "@/middleware/authMiddleware";

const router = Router();

router.use(protect);

// Kullanıcı aktivite takibi
router.get("/user/activity", activityController.getUserActivity);
router.get("/user/stats", activityController.getUserStats);
router.get("/user/progress", activityController.getUserProgress);
router.get("/user/patterns", activityController.getLearningPatterns);
router.get("/user/streak", activityController.updateStreak);

// Detaylı raporlar
router.get("/daily", activityController.getDailyActivity);
router.get("/weekly", activityController.getWeeklySummary);
router.get("/monthly", activityController.getMonthlyReport);
router.get("/analytics", activityController.getStudyAnalytics);

// Başarılar ve liderlik
router.get("/achievements", activityController.getUserAchievements);
router.get("/leaderboard", activityController.getLeaderboard);

export default router;
