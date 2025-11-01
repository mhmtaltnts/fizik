import { Request, Response, NextFunction } from "express";
import { Quiz, QuizResult, IQuiz, IQuizResult } from "../models/Quiz.js";
import { AuthenticatedRequest } from "./auth.js";
import { Types } from "mongoose";

// Extended request interfaces
interface QuizRequest extends AuthenticatedRequest {
  quiz?: IQuiz;
}

interface AttemptRequest extends QuizRequest {
  body: {
    startTime: string;
    endTime: string;
    answers: Array<{
      questionIndex: number;
      answer: any;
      timeSpent?: number;
    }>;
  };
}

// Helper function to check if user is quiz owner
const isQuizOwner = (quiz: IQuiz, userId: Types.ObjectId): boolean => {
  // ✅ createdBy kontrolü - null/undefined durumunu handle et
  if (!quiz.createdBy) {
    return false;
  }
  return quiz.createdBy.toString() === userId.toString();
};

// Helper function to check if user is admin
const isAdmin = (userRole: string): boolean => {
  return userRole === "admin";
};

// Helper function to check if user is teacher
const isTeacher = (userRole: string): boolean => {
  return userRole === "teacher";
};

// Quiz sahibi kontrolü - Sadece quiz oluşturanı güncelleyebilir/silebilir
export const checkQuizOwnership = async (
  req: QuizRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz || !quiz.isActive) {
      res.status(404).json({
        success: false,
        message: "Quiz bulunamadı",
      });
      return;
    }

    // ✅ User kontrolü
    if (!req.user || !req.user._id) {
      res.status(401).json({
        success: false,
        message: "Kimlik doğrulaması gerekli",
      });
      return;
    }

    // Admin her zaman erişebilir
    if (isAdmin(req.user.role)) {
      next();
      return;
    }

    // ✅ Quiz sahibi kontrolü - helper function kullanarak
    if (!isQuizOwner(quiz, req.user._id)) {
      res.status(403).json({
        success: false,
        message: "Bu quiz'i düzenleme yetkiniz yok",
      });
      return;
    }

    next();
  } catch (error) {
    console.error("Check quiz ownership error:", error);
    res.status(500).json({
      success: false,
      message: "Yetki kontrolü sırasında hata oluştu",
    });
  }
};

// Quiz deneme sayısı kontrolü
export const checkAttemptLimit = async (
  req: AttemptRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quizId = req.params.id;
    const userId = req.user?._id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Kimlik doğrulaması gerekli",
      });
      return;
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz || !quiz.isActive || !quiz.isPublished) {
      res.status(404).json({
        success: false,
        message: "Quiz bulunamadı veya mevcut değil",
      });
      return;
    }

    // Maksimum deneme sayısı kontrolü
    if (quiz.settings.maxAttempts > 0) {
      const attemptCount = await QuizResult.countDocuments({
        user: userId,
        quiz: quizId,
      });

      if (attemptCount >= quiz.settings.maxAttempts) {
        res.status(400).json({
          success: false,
          message: `Bu quiz için maksimum ${quiz.settings.maxAttempts} deneme hakkınız bulunmaktadır`,
        });
        return;
      }
    }

    // Quiz bilgilerini req'e ekle
    req.quiz = quiz;
    next();
  } catch (error) {
    console.error("Check attempt limit error:", error);
    res.status(500).json({
      success: false,
      message: "Deneme limiti kontrolü sırasında hata oluştu",
    });
  }
};

// Quiz zaman sınırı kontrolü
export const validateQuizTiming = (
  req: AttemptRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const { startTime, endTime } = req.body;
    const quiz = req.quiz;

    if (!quiz) {
      res.status(400).json({
        success: false,
        message: "Quiz bilgisi bulunamadı",
      });
      return;
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const duration = Math.round((end.getTime() - start.getTime()) / 1000); // saniye

    // Geçerli zaman kontrolü
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      res.status(400).json({
        success: false,
        message: "Geçersiz zaman formatı",
      });
      return;
    }

    // Zaman sınırı kontrolü
    if (quiz.settings.timeLimit) {
      const timeLimitInSeconds = quiz.settings.timeLimit * 60;

      // %10 tolerans ekle (ağ gecikmesi için)
      const tolerance = Math.ceil(timeLimitInSeconds * 0.1);

      if (duration > timeLimitInSeconds + tolerance) {
        res.status(400).json({
          success: false,
          message: `Quiz süresi ${quiz.settings.timeLimit} dakikayı aştı`,
        });
        return;
      }
    }

    // Minimum süre kontrolü (çok hızlı gönderimi engelle)
    const minimumTime = quiz.questions.length * 5; // Soru başına 5 saniye minimum
    if (duration < minimumTime) {
      res.status(400).json({
        success: false,
        message: "Quiz çok hızlı tamamlandı. Lütfen soruları dikkatli okuyun.",
      });
      return;
    }

    next();
  } catch (error) {
    console.error("Validate quiz timing error:", error);
    res.status(500).json({
      success: false,
      message: "Zaman kontrolü sırasında hata oluştu",
    });
  }
};

// Soru sayısı kontrolü
export const validateAnswerCount = (
  req: AttemptRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const { answers } = req.body;
    const quiz = req.quiz;

    if (!quiz) {
      res.status(400).json({
        success: false,
        message: "Quiz bilgisi bulunamadı",
      });
      return;
    }

    // Cevap dizisi kontrolü
    if (!Array.isArray(answers)) {
      res.status(400).json({
        success: false,
        message: "Cevaplar dizi formatında olmalı",
      });
      return;
    }

    // Cevap sayısı kontrolü
    if (answers.length !== quiz.questions.length) {
      res.status(400).json({
        success: false,
        message: `Tüm sorular cevaplanmalı. Beklenen: ${quiz.questions.length}, Gelen: ${answers.length}`,
      });
      return;
    }

    // Her sorunun cevaplandığını kontrol et
    for (let i = 0; i < answers.length; i++) {
      const answer = answers[i];

      if (!answer || answer.answer === undefined || answer.answer === null) {
        res.status(400).json({
          success: false,
          message: `${i + 1}. soru cevaplanmamış`,
        });
        return;
      }

      // Question index kontrolü
      if (answer.questionIndex !== i) {
        res.status(400).json({
          success: false,
          message: `Soru indeksi uyumsuz: ${answer.questionIndex} yerine ${i} bekleniyor`,
        });
        return;
      }
    }

    next();
  } catch (error) {
    console.error("Validate answer count error:", error);
    res.status(500).json({
      success: false,
      message: "Cevap kontrolü sırasında hata oluştu",
    });
  }
};

// Quiz durumu kontrolü (yayınlanmış ve aktif mi?)
export const checkQuizStatus = async (
  req: QuizRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404).json({
        success: false,
        message: "Quiz bulunamadı",
      });
      return;
    }

    if (!quiz.isActive) {
      res.status(410).json({
        success: false,
        message: "Bu quiz artık mevcut değil",
      });
      return;
    }

    if (!quiz.isPublished) {
      // ✅ User kontrolü
      if (!req.user || !req.user._id) {
        res.status(401).json({
          success: false,
          message: "Kimlik doğrulaması gerekli",
        });
        return;
      }

      // Sadece quiz sahibi ve admin yayınlanmamış quiz'e erişebilir
      if (!isAdmin(req.user.role) && !isQuizOwner(quiz, req.user._id)) {
        res.status(403).json({
          success: false,
          message: "Bu quiz henüz yayınlanmamış",
        });
        return;
      }
    }

    req.quiz = quiz;
    next();
  } catch (error) {
    console.error("Check quiz status error:", error);
    res.status(500).json({
      success: false,
      message: "Quiz durumu kontrol edilirken hata oluştu",
    });
  }
};

// Rate limiting - Spam koruması
export const quizAttemptRateLimit = async (
  req: AttemptRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?._id;
    const quizId = req.params.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Kimlik doğrulaması gerekli",
      });
      return;
    }

    // Son 5 dakikada aynı quiz'e kaç deneme yapılmış kontrol et
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentAttempts = await QuizResult.countDocuments({
      user: userId,
      quiz: quizId,
      createdAt: { $gte: fiveMinutesAgo },
    });

    if (recentAttempts >= 3) {
      res.status(429).json({
        success: false,
        message: "Çok fazla deneme yapıyorsunuz. Lütfen 5 dakika bekleyin.",
      });
      return;
    }

    next();
  } catch (error) {
    console.error("Quiz attempt rate limit error:", error);
    res.status(500).json({
      success: false,
      message: "Rate limit kontrolü sırasında hata oluştu",
    });
  }
};

// Sonuç erişim kontrolü - Kullanıcı sadece kendi sonuçlarını görebilir
export const checkResultAccess = async (
  req: QuizRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.query;
    const requestingUser = req.user;

    if (!requestingUser || !requestingUser._id) {
      res.status(401).json({
        success: false,
        message: "Kimlik doğrulaması gerekli",
      });
      return;
    }

    // Admin her zaman erişebilir
    if (isAdmin(requestingUser.role)) {
      next();
      return;
    }

    // Öğretmen sadece kendi oluşturduğu quiz'lerin sonuçlarını görebilir
    if (isTeacher(requestingUser.role)) {
      const quiz = await Quiz.findById(req.params.id);
      if (quiz && isQuizOwner(quiz, requestingUser._id)) {
        next();
        return;
      }
    }

    // Normal kullanıcı sadece kendi sonuçlarını görebilir
    if (userId && userId !== requestingUser._id.toString()) {
      res.status(403).json({
        success: false,
        message: "Başkasının sonuçlarını görme yetkiniz yok",
      });
      return;
    }

    next();
  } catch (error) {
    console.error("Check result access error:", error);
    res.status(500).json({
      success: false,
      message: "Sonuç erişim kontrolü sırasında hata oluştu",
    });
  }
};

// Quiz önizleme erişim kontrolü
export const checkPreviewAccess = async (
  req: QuizRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404).json({
        success: false,
        message: "Quiz bulunamadı",
      });
      return;
    }

    // ✅ User kontrolü
    if (!req.user || !req.user._id) {
      res.status(401).json({
        success: false,
        message: "Kimlik doğrulaması gerekli",
      });
      return;
    }

    // Admin ve quiz sahibi her zaman erişebilir
    if (isAdmin(req.user.role) || isQuizOwner(quiz, req.user._id)) {
      req.quiz = quiz;
      next();
      return;
    }

    // Yayınlanmış ve aktif quiz'lere herkes erişebilir
    if (quiz.isActive && quiz.isPublished) {
      req.quiz = quiz;
      next();
      return;
    }

    res.status(403).json({
      success: false,
      message: "Bu quiz'i görüntüleme yetkiniz yok",
    });
  } catch (error) {
    console.error("Check preview access error:", error);
    res.status(500).json({
      success: false,
      message: "Önizleme erişim kontrolü sırasında hata oluştu",
    });
  }
};
