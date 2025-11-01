import { Router } from "express";
import {
  createQuiz,
  getQuiz,
  getAllQuizzes,
  updateQuiz,
  deleteQuiz,
  publishQuiz,
  unpublishQuiz,
  startQuizAttempt,
  submitQuizAttempt,
  getQuizProgress,
  getQuizzesByTopic,
  getQuizzesByLesson,
  searchQuizzes,
  getPopularQuizzes,
  getQuizAnalytics,
} from "./quiz.controller";
import { protect, authorize } from "@/middleware/authMiddleware";

const router = Router();

// Public routes
router.get("/", getAllQuizzes);
router.get("/search", searchQuizzes);
router.get("/popular", getPopularQuizzes);
router.get("/topic/:topicId", getQuizzesByTopic);
router.get("/lesson/:lessonId", getQuizzesByLesson);
router.get("/:id", getQuiz);

// Protected routes (require authentication)
router.use(protect);

router.get("/:id/progress", getQuizProgress);
router.get("/:id/analytics", getQuizAnalytics);
router.post("/:id/start", startQuizAttempt);
router.post("/:id/submit", submitQuizAttempt);

// Teacher/Admin only routes
router.post("/", authorize(["teacher", "admin", "moderator"]), createQuiz);
router.put("/:id", authorize(["teacher", "admin", "moderator"]), updateQuiz);
router.patch(
  "/:id/publish",
  authorize(["teacher", "admin", "moderator"]),
  publishQuiz
);
router.patch(
  "/:id/unpublish",
  authorize(["teacher", "admin", "moderator"]),
  unpublishQuiz
);

// Admin only routes
router.delete("/:id", authorize(["admin"]), deleteQuiz);

export default router;
