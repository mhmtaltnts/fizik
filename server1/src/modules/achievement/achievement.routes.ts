import { Router } from "express";
import {
  createAchievement,
  getAllAchievements,
  getAchievementProgress,
  getUserAchievements,
  getUserProgress,
  getUserStats,
  getLeaderboard,
  updateAchievement,
  deleteAchievement,
  checkAchievements,
  canAttemptQuiz,
} from "./achievement.controller";
import { protect, authorize } from "@/middleware/authMiddleware";

const router = Router();

// Public routes
router.get("/leaderboard", getLeaderboard);
router.get("/", getAllAchievements);

// Protected routes (require authentication)
router.use(protect);

router.get("/progress", getAchievementProgress);
router.get("/user/achievements", getUserAchievements);
router.get("/user/progress", getUserProgress);
router.get("/user/stats", getUserStats);
router.post("/check", checkAchievements);
router.post("/can-attempt-quiz", canAttemptQuiz); // YENİ EKLENDİ

// Admin only routes
router.post("/", authorize(["admin"]), createAchievement);
router.put("/:id", authorize(["admin"]), updateAchievement);
router.delete("/:id", authorize(["admin"]), deleteAchievement);

export default router;
