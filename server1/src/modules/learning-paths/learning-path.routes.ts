import { Router } from "express";
import {
  createLearningPath,
  getLearningPath,
  getAllLearningPaths,
  updateLearningPath,
  deleteLearningPath,
  publishLearningPath,
  unpublishLearningPath,
  enrollUser,
  getUserProgress,
  updateProgress,
  getMyLearningPaths,
  getRecommendedLearningPaths,
  getLearningPathAnalytics,
  searchLearningPaths,
  getPopularLearningPaths,
  getLearningPathsByGrade,
} from "./learning-path.controller";
import { protect, authorize } from "@/middleware/authMiddleware";

const router = Router();

// Public routes
router.get("/", getAllLearningPaths);
router.get("/search", searchLearningPaths);
router.get("/popular", getPopularLearningPaths);
router.get("/grade/:grade", getLearningPathsByGrade);
router.get("/:id", getLearningPath);

// Protected routes (require authentication)
router.use(protect);

router.get("/my/recommendations", getRecommendedLearningPaths);
router.get("/my/paths", getMyLearningPaths);
router.get("/:id/progress", getUserProgress);
router.post("/:id/enroll", enrollUser);
router.patch("/:id/progress", updateProgress);
router.get("/:id/analytics", getLearningPathAnalytics);

// Teacher/Admin only routes
router.post(
  "/",
  authorize(["teacher", "admin", "moderator"]),
  createLearningPath
);
router.put(
  "/:id",
  authorize(["teacher", "admin", "moderator"]),
  updateLearningPath
);
router.patch(
  "/:id/publish",
  authorize(["teacher", "admin", "moderator"]),
  publishLearningPath
);
router.patch(
  "/:id/unpublish",
  authorize(["teacher", "admin", "moderator"]),
  unpublishLearningPath
);

// Admin only routes
router.delete("/:id", authorize(["admin"]), deleteLearningPath);

export default router;
