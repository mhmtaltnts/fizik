import express from "express";
import * as quizController from "../controllers/quizResultController.js";
import { body, param, query } from "express-validator";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { Types } from "mongoose";
import { Quiz } from "../models/Quiz.js";
import { QuizResult } from "@/models/QuizResult";

const router = express.Router();

const quizAttemptValidation = [
  body("answers").isArray({ min: 1 }).withMessage("Cevaplar dizisi gerekli"),

  body("startTime").isISO8601().withMessage("Geçerli başlangıç zamanı gerekli"),

  body("endTime").isISO8601().withMessage("Geçerli bitiş zamanı gerekli"),

  body("answers.*.answer").exists().withMessage("Her soru için cevap gerekli"),

  body("answers.*.timeSpent")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Geçirilen süre pozitif bir sayı olmalı"),
];

const queryValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Sayfa numarası pozitif bir tam sayı olmalı"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit 1-100 arasında olmalı"),

  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Arama sorgusu çok uzun"),

  query("topicId").optional().isMongoId().withMessage("Geçersiz konu ID"),

  query("lessonId").optional().isMongoId().withMessage("Geçersiz ders ID"),

  query("difficulty")
    .optional()
    .isIn(["easy", "medium", "hard"])
    .withMessage("Geçersiz zorluk seviyesi"),

  query("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished boolean olmalı"),

  query("sortBy")
    .optional()
    .isIn(["title", "createdAt", "updatedAt", "difficulty"])
    .withMessage("Geçersiz sıralama alanı"),

  query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("Geçersiz sıralama düzeni"),
];

router.get(
  "/:id/stats",
  [
    protect,
    authorize(["teacher", "admin"]),
    param("id").isMongoId().withMessage("Geçersiz quiz ID"),
  ],
  async (req: AuthenticatedRequest, res: express.Response) => {
    try {
      const quiz = await Quiz.findById(req.params.id);
      if (!quiz || !quiz.isActive) {
        return res.status(404).json({
          success: false,
          message: "Quiz bulunamadı",
        });
      }

      // Detaylı istatistikler
      const totalAttempts = await QuizResult.countDocuments({
        quiz: new Types.ObjectId(req.params.id),
      });
      const passedAttempts = await QuizResult.countDocuments({
        quiz: new Types.ObjectId(req.params.id),
        isPassed: true,
      });

      const scoreDistribution = await QuizResult.aggregate([
        { $match: { quiz: new Types.ObjectId(req.params.id) } },
        {
          $bucket: {
            groupBy: "$score",
            boundaries: [0, 25, 50, 75, 90, 101],
            default: "Other",
            output: {
              count: { $sum: 1 },
              averageScore: { $avg: "$score" },
            },
          },
        },
      ]);

      const avgCompletionTime = await QuizResult.aggregate([
        { $match: { quiz: new Types.ObjectId(req.params.id) } },
        { $group: { _id: null, avgTime: { $avg: "$totalTime" } } },
      ]);

      res.status(200).json({
        success: true,
        data: {
          quiz: {
            title: quiz.title,
            totalQuestions: quiz.questions.length,
            difficulty: quiz.difficulty,
          },
          stats: {
            totalAttempts,
            passedAttempts,
            successRate:
              totalAttempts > 0
                ? ((passedAttempts / totalAttempts) * 100).toFixed(2)
                : 0,
            averageScore: quiz.stats.averageScore || 0,
            averageCompletionTime: avgCompletionTime[0]?.avgTime || 0,
            scoreDistribution,
          },
        },
      });
    } catch (error) {
      console.error("Get quiz stats error:", error);
      res.status(500).json({
        success: false,
        message: "İstatistikler getirilirken hata oluştu",
      });
    }
  }
);

router.get(
  "/my-results",
  [protect, ...queryValidation],
  async (req: AuthenticatedRequest, res: express.Response) => {
    try {
      const { page = "1", limit = "10" } = req.query;
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      const results = await QuizResult.find({
        user: new Types.ObjectId(req.user!.id),
      })
        .populate("quiz", "title description difficulty")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum);

      const total = await QuizResult.countDocuments({
        user: new Types.ObjectId(req.user!.id),
      });

      res.status(200).json({
        success: true,
        data: results,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      console.error("Get my results error:", error);
      res.status(500).json({
        success: false,
        message: "Sonuçlarınız getirilirken hata oluştu",
      });
    }
  }
);
// Quiz sonuçlarını getir - Öğretmenler, adminler ve quiz sahibi
router.get(
  "/:id/results",
  [
    protect,
    param("id").isMongoId().withMessage("Geçersiz quiz ID"),
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Sayfa numarası pozitif bir tam sayı olmalı"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit 1-100 arasında olmalı"),
    query("userId").optional().isMongoId().withMessage("Geçersiz kullanıcı ID"),
  ],
  quizController.getQuizResults
);

// Kullanıcının quiz denemelerini getir - Her kullanıcı kendi sonuçlarını görebilir
router.get(
  "/user/:userId/attempts",
  [
    protect,
    param("userId").isMongoId().withMessage("Geçersiz kullanıcı ID"),
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Sayfa numarası pozitif bir tam sayı olmalı"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit 1-100 arasında olmalı"),
  ],
  quizController.getUserQuizAttempts
);

// Quiz denemesi gönder - Tüm kayıtlı kullanıcılar
router.post(
  "/:id/attempt",
  [
    protect,
    param("id").isMongoId().withMessage("Geçersiz quiz ID"),
    ...quizAttemptValidation,
  ],
  quizController.submitQuizAttempt
);

export default router;
