import { Router } from "express";
import {
  createTopic,
  getTopic,
  getTopicBySlug,
  getAllTopics,
  updateTopic,
  deleteTopic,
  publishTopic,
  unpublishTopic,
  getTopicsByGrade,
  getPrerequisiteTree,
  getRelatedTopics,
  searchTopics,
  getPopularTopics,
  getTopicProgress,
  validatePrerequisites,
} from "./topic.controller";
import { protect, authorize } from "@/middleware/authMiddleware";

const router = Router();

// Public routes
router.get("/", getAllTopics);
router.get("/search", searchTopics);
router.get("/popular", getPopularTopics);
router.get("/grade/:grade", getTopicsByGrade);
router.get("/slug/:slug", getTopicBySlug);
router.get("/:id", getTopic);
router.get("/:id/related", getRelatedTopics);
router.get("/:id/prerequisites", getPrerequisiteTree);

// Protected routes (require authentication)
router.use(protect);

router.get("/:id/progress", getTopicProgress);
router.get("/:id/validate-prerequisites", validatePrerequisites);

// Teacher/Admin only routes
router.post("/", authorize(["teacher", "admin", "moderator"]), createTopic);
router.put("/:id", authorize(["teacher", "admin", "moderator"]), updateTopic);
router.patch(
  "/:id/publish",
  authorize(["teacher", "admin", "moderator"]),
  publishTopic
);
router.patch(
  "/:id/unpublish",
  authorize(["teacher", "admin", "moderator"]),
  unpublishTopic
);

// Admin only routes
router.delete("/:id", authorize(["admin"]), deleteTopic);

export default router;
