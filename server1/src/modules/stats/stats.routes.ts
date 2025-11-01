import { Router } from "express";
import * as statsController from "./stats.controller";
import { protect } from "@/middleware/authMiddleware";

const router = Router();

// Public routes
router.post("/track/view", statsController.trackView);
router.get("/stats/:entityType/:entityId", statsController.getStats);
router.get("/popular/:entityType", statsController.getPopularContent);

// Protected routes
router.use(protect);
router.post("/track/completion", statsController.trackCompletion);
router.post("/quiz/attempt", statsController.recordQuizAttempt);

export default router;
