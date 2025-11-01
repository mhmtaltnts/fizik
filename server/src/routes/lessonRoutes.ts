import express from "express";
import * as lessonController from "../controllers/lessonController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();
// Public routes
router.get("/", lessonController.getAllLessons);
router.get("/:id", lessonController.getLessonById);
router.get("/topic/:topicId", lessonController.getLessonsByTopic);

// Protected routes
router.use(protect);

// Teacher and admin routes
router.post(
  "/",
  authorize(["teacher", "admin"]),
  lessonController.createLesson
);
router.put(
  "/:id",
  authorize(["teacher", "admin"]),
  lessonController.updateLesson
);
router.patch(
  "/:id/publish",
  authorize(["teacher", "admin"]),
  lessonController.updatePublishStatus
);
router.delete(
  "/:id",
  authorize(["teacher", "admin"]),
  lessonController.deleteLesson
);

// Student routes
router.post(
  "/:id/complete",
  authorize(["student"]),
  lessonController.completeLesson
);

router.get("/:id/stats", lessonController.getLessonStats);

export default router;
