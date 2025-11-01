// routes/quizRoutes.ts
// routes/quizRoutes.ts
import express from "express";
import * as quizController from "../controllers/quizController.js";
import { body, param, query } from "express-validator";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { Quiz } from "../models/Quiz.js";

const router = express.Router();

// Validation kuralları
const quizValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Başlık gerekli")
    .isLength({ max: 200 })
    .withMessage("Başlık 200 karakterden az olmalı"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Açıklama 1000 karakterden az olmalı"),

  body("topic").optional().isMongoId().withMessage("Geçersiz konu ID"),

  body("lesson").optional().isMongoId().withMessage("Geçersiz ders ID"),

  body("settings.timeLimit")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Zaman sınırı pozitif bir sayı olmalı"),

  body("settings.questionCount")
    .isInt({ min: 1 })
    .withMessage("Soru sayısı en az 1 olmalı"),

  body("settings.passingScore")
    .isInt({ min: 0, max: 100 })
    .withMessage("Geçme puanı 0-100 arasında olmalı"),

  body("settings.maxAttempts")
    .isInt({ min: 0 })
    .withMessage("Maksimum deneme sayısı pozitif olmalı"),

  body("questions").isArray({ min: 1 }).withMessage("En az bir soru gerekli"),

  body("questions.*.type")
    .isIn([
      "multiple-choice",
      "multiple-select",
      "true-false",
      "fill-blank",
      "matching",
      "calculation",
      "ordering",
      "essay",
    ])
    .withMessage("Geçersiz soru tipi"),

  body("questions.*.question").notEmpty().withMessage("Soru metni gerekli"),

  body("questions.*.options")
    .optional()
    .isArray()
    .withMessage("Seçenekler dizi olmalı"),

  body("questions.*.correctAnswer").custom((value, { req }) => {
    const questionIndex = (req as any).body.questions?.findIndex(
      (q: any) => q.correctAnswer === value
    );
    const question = (req as any).body.questions?.[questionIndex];

    if (question && question.type === "essay") {
      return true;
    }

    if (!value && value !== 0 && value !== false) {
      throw new Error("Doğru cevap gerekli");
    }

    return true;
  }),

  body("questions.*.points")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Puan pozitif bir sayı olmalı"),

  body("difficulty")
    .optional()
    .isIn(["easy", "medium", "hard"])
    .withMessage("Geçersiz zorluk seviyesi"),

  body("xpReward")
    .optional()
    .isInt({ min: 0 })
    .withMessage("XP ödülü pozitif bir sayı olmalı"),
];

// Genel query validation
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

// Public routes - Kimlik doğrulama gerektirmeyen
router.get("/", queryValidation, quizController.getAllQuizzes);

router.get(
  "/:id",
  [param("id").isMongoId().withMessage("Geçersiz quiz ID")],
  quizController.getQuizById
);

// Protected routes - Kimlik doğrulama gerektiren
// Quiz oluşturma - Sadece öğretmenler ve adminler
router.post(
  "/",
  [protect, authorize(["teacher", "admin"]), ...quizValidation],
  quizController.createQuiz
);

// Quiz güncelleme - Sadece öğretmenler ve adminler
router.put(
  "/:id",
  [
    protect,
    authorize(["teacher", "admin"]),
    param("id").isMongoId().withMessage("Geçersiz quiz ID"),
    ...quizValidation,
  ],
  quizController.updateQuiz
);

// Quiz silme - Sadece öğretmenler ve adminler
router.delete(
  "/:id",
  [
    protect,
    authorize(["teacher", "admin"]),
    param("id").isMongoId().withMessage("Geçersiz quiz ID"),
  ],
  quizController.deleteQuiz
);

// Quiz yayınlama durumu değiştirme - Sadece öğretmenler ve adminler
router.patch(
  "/:id/publish",
  [
    protect,
    authorize(["teacher", "admin"]),
    param("id").isMongoId().withMessage("Geçersiz quiz ID"),
  ],
  quizController.togglePublishStatus
);

// İstatistikler için ek route'lar

// Quiz istatistikleri - Sadece öğretmenler ve adminler

// En popüler quiz'ler - Public
router.get(
  "/popular/list",
  [
    query("limit")
      .optional()
      .isInt({ min: 1, max: 20 })
      .withMessage("Limit 1-20 arasında olmalı"),
  ],
  async (req: express.Request, res: express.Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;

      const popularQuizzes = await Quiz.find({
        isActive: true,
        isPublished: true,
      })
        .sort({ "stats.attemptCount": -1, "stats.averageScore": -1 })
        .limit(limit)
        .populate("topic", "title")
        .populate("lesson", "title")
        .select("title description difficulty stats xpReward");

      res.status(200).json({
        success: true,
        data: popularQuizzes,
      });
    } catch (error) {
      console.error("Get popular quizzes error:", error);
      res.status(500).json({
        success: false,
        message: "Popüler quiz'ler getirilirken hata oluştu",
      });
    }
  }
);

// Kullanıcının kendi sonuçları - Öğrenci sadece kendi sonuçlarını görebilir

// Quiz önizlemesi - Sadece sorular, cevaplar olmadan
router.get(
  "/:id/preview",
  [protect, param("id").isMongoId().withMessage("Geçersiz quiz ID")],
  async (req: AuthenticatedRequest, res: express.Response) => {
    try {
      const quiz = await Quiz.findById(req.params.id)
        .populate("topic", "title")
        .populate("lesson", "title");

      if (!quiz || !quiz.isActive || !quiz.isPublished) {
        return res.status(404).json({
          success: false,
          message: "Quiz bulunamadı veya mevcut değil",
        });
      }

      // Cevapları ve açıklamaları kaldır
      const previewQuestions = quiz.questions.map((question: any) => ({
        type: question.type,
        question: question.question,
        options: question.options?.map((option: any) => ({
          text: option.text,
        })),
        hint: question.hint,
        points: question.points,
        difficulty: question.difficulty,
        image: question.image,
        diagram: question.diagram,
        formula: question.formula,
        variables: question.variables,
      }));

      const previewData = {
        _id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        topic: quiz.topic,
        lesson: quiz.lesson,
        settings: quiz.settings,
        questions: previewQuestions,
        difficulty: quiz.difficulty,
        xpReward: quiz.xpReward,
      };

      res.status(200).json({
        success: true,
        data: previewData,
      });
    } catch (error) {
      console.error("Get quiz preview error:", error);
      res.status(500).json({
        success: false,
        message: "Quiz önizlemesi getirilirken hata oluştu",
      });
    }
  }
);

export default router;
