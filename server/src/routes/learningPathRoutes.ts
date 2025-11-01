import express from "express";
import {
  getAllLearningPaths,
  getLearningPathById,
  createLearningPath,
  updateLearningPath,
  deleteLearningPath,
  enrollLearningPath,
  updateProgress,
  getLearningPathStats,
  getLearningPathsByGrade,
  getPopularLearningPaths,
  togglePublish,
} from "../controllers/learningPathController.js";

// Middleware'ler - authMiddleware.ts'den import et
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  validateCreateLearningPath,
  validateUpdateLearningPath,
  validateMongoId,
  validateGradeParam,
  validateQueryParams,
  validateProgressUpdate,
} from "../utils/validations.js";

const router = express.Router();

// Public routes
router.get("/", validateQueryParams, getAllLearningPaths);
router.get("/popular", getPopularLearningPaths);
router.get(
  "/grade/:grade",
  validateGradeParam,
  // checkGradeAccess kaldırıldı - eğer gerekliyse implement edilmeli
  getLearningPathsByGrade
);
router.get("/:id", validateMongoId, getLearningPathById);

// Protected routes - Sadece giriş yapmış kullanıcılar
router.use(protect);

router.post("/:id/enroll", validateMongoId, enrollLearningPath);
router.post(
  "/:id/progress",
  validateMongoId,
  validateProgressUpdate,
  updateProgress
);

// Teacher ve Admin routes - authorize fonksiyonunu düzgün kullan
router.post(
  "/",
  authorize(["teacher", "admin"]), // Array olarak gönder
  validateCreateLearningPath,
  createLearningPath
);
router.put(
  "/:id",
  authorize(["teacher", "admin"]), // Array olarak gönder
  validateMongoId,
  validateUpdateLearningPath,
  updateLearningPath
);
router.patch(
  "/:id/publish",
  authorize(["teacher", "admin"]), // Array olarak gönder
  validateMongoId,
  togglePublish
);
router.get(
  "/:id/stats",
  authorize(["teacher", "admin"]), // Array olarak gönder
  validateMongoId,
  getLearningPathStats
);

// Admin only routes
router.delete(
  "/:id",
  authorize(["admin"]), // Array olarak gönder
  validateMongoId,
  deleteLearningPath
);

export default router;
