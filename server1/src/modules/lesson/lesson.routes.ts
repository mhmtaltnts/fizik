import { Router } from "express";
import {
  createLesson,
  getLesson,
  getLessonBySlug,
  getAllLessons,
  updateLesson,
  deleteLesson,
  publishLesson,
  unpublishLesson,
  getLessonsByTopic,
  getLessonProgress,
  updateLessonProgress,
  searchLessons,
  getPopularLessons,
  recordLessonView,
} from "./lesson.controller";
import { protect, authorize } from "@/middleware/authMiddleware";

const router = Router();

// Public routes
router.get("/", getAllLessons);
router.get("/search", searchLessons);
router.get("/popular", getPopularLessons);
router.get("/topic/:topicId", getLessonsByTopic);
router.get("/slug/:slug", getLessonBySlug);
router.get("/:id", getLesson);
router.patch("/:id/view", recordLessonView);

// Protected routes (require authentication)
router.use(protect);

router.get("/:id/progress", getLessonProgress);
router.patch("/:id/progress", updateLessonProgress);

// Teacher/Admin only routes
router.post("/", authorize(["teacher", "admin", "moderator"]), createLesson);
router.put("/:id", authorize(["teacher", "admin", "moderator"]), updateLesson);
router.patch(
  "/:id/publish",
  authorize(["teacher", "admin", "moderator"]),
  publishLesson
);
router.patch(
  "/:id/unpublish",
  authorize(["teacher", "admin", "moderator"]),
  unpublishLesson
);

// Admin only routes
router.delete("/:id", authorize(["admin"]), deleteLesson);

export default router;
