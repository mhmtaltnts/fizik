import express from "express";
import * as topicController from "../controllers/topicController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import verifyJWT from "../middleware/verifyJWT.js";
import {
  topicQueryValidation,
  topicValidation,
  topicStatusValidation,
  topicBulkValidation,
  validate,
} from "@/utils/validations.js";

const router = express.Router();
// Public routes
router.get("/", validate(topicQueryValidation), topicController.listTopics);
router.get("/stats", topicController.getStats);
router.get(
  "/search/suggestions",
  /* validate(searchSuggestionsValidation), */
  topicController.searchSuggestion
);
router.get("/:id/stats", topicController.getTopicStats);
router.get("/:id/related", topicController.getRelatedTopics);
router.get("/:id/prerequisites", topicController.getPrerequisites);
router.post("/:id/view", topicController.viewTopic);
router.get("/:id", topicController.getTopicById);
router.get("/:slug", topicController.getTopicBySlug);
//router.get("/grade/:grade/units", topicController.getGrade);

// Protected routes (require authentication)
router.use(protect);
router.use(verifyJWT);
// Admin/Teacher routes
router.post(
  "/",
  authorize(["admin", "teacher"]),
  validate(topicValidation),
  topicController.createTopic
);
router.put(
  "/:id",
  authorize(["admin", "teacher"]),
  validate(topicValidation),
  topicController.updateTopic
);
router.patch(
  "/:id/status",
  authorize(["admin", "teacher"]),
  validate(topicStatusValidation),
  topicController.updateTopicStatus
);
router.delete("/:id", authorize(["admin"]), topicController.deleteTopic);
router.post(
  "/:id/duplicate",
  authorize(["admin"]),
  topicController.createDuplicate
);

router.post(
  "/bulk-update",
  authorize(["admin"]),
  validate(topicBulkValidation),
  topicController.bulkUpdate
);

export default router;
