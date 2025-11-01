// controllers/quizController.ts
import { Request, Response } from "express";
import { validationResult } from "express-validator";
import { Quiz, IQuestion } from "../models/Quiz.js";
import { AuthenticatedRequest } from "../types/auth.js";
import mongoose, { Types } from "mongoose";

// Interfaces for requests (güncellenmiş)
interface GetAllQuizzesRequest extends Request {
  query: {
    page?: string;
    limit?: string;
    search?: string;
    topicId?: string;
    lessonId?: string;
    difficulty?: string;
    isPublished?: string;
    sortBy?: string;
    sortOrder?: string;
  };
}

interface GetQuizByIdRequest extends Request {
  params: {
    id: string;
  };
}

interface CreateQuizRequest extends AuthenticatedRequest {
  body: {
    title: string;
    description?: string;
    topic?: string;
    lesson?: string;
    settings: {
      timeLimit?: number;
      questionCount: number;
      passingScore: number;
      maxAttempts: number;
      showCorrectAnswers: boolean;
      randomizeQuestions: boolean;
      randomizeOptions: boolean;
    };
    questions: IQuestion[];
    difficulty?: "easy" | "medium" | "hard";
    xpReward?: number;
  };
}

interface UpdateQuizRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
  body: Partial<CreateQuizRequest["body"]>;
}

interface DeleteQuizRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
}

interface TogglePublishStatusRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
}

// Tüm quiz'leri getir (filtreleme ve sayfalama ile)
export const getAllQuizzes = async (
  req: GetAllQuizzesRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      page = "1",
      limit = "10",
      search,
      topicId,
      lessonId,
      difficulty,
      isPublished,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // Filtre objesi oluştur
    const filter: any = { isActive: true };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (topicId) filter.topic = new Types.ObjectId(topicId);
    if (lessonId) filter.lesson = new Types.ObjectId(lessonId);
    if (difficulty) filter.difficulty = difficulty;
    if (isPublished !== undefined) filter.isPublished = isPublished === "true";

    // Sayfalama hesapla
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Quiz'leri getir
    const quizzes = await Quiz.find(filter)
      .populate("topic", "title slug")
      .populate("lesson", "title slug")
      .populate("createdBy", "profile.firstName profile.lastName email")
      .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1 })
      .skip(skip)
      .limit(limitNum);

    // Toplam sayı
    const total = await Quiz.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: quizzes,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get quizzes error:", error);
    res.status(500).json({
      success: false,
      message: "Quiz'ler getirilirken server hatası oluştu",
    });
  }
};

// ID ile quiz getir
export const getQuizById = async (
  req: GetQuizByIdRequest,
  res: Response
): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate("topic", "title slug")
      .populate("lesson", "title slug")
      .populate("createdBy", "profile.firstName profile.lastName email")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName email");

    if (!quiz || !quiz.isActive) {
      res.status(404).json({
        success: false,
        message: "Quiz bulunamadı",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: quiz,
    });
  } catch (error: any) {
    console.error("Get quiz error:", error);
    if (error.name === "CastError") {
      res.status(400).json({
        success: false,
        message: "Geçersiz quiz ID",
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: "Quiz getirilirken server hatası oluştu",
    });
  }
};

// Yeni quiz oluştur
export const createQuiz = async (
  req: CreateQuizRequest,
  res: Response
): Promise<void> => {
  try {
    // Validation hatalarını kontrol et
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        message: "Validation hatası",
        errors: errors.array(),
      });
      return;
    }

    // String ID'yi ObjectId'ye çevir
    const userId = new Types.ObjectId(req.user!.id);

    const quizData = {
      ...req.body,
      createdBy: userId,
      lastUpdatedBy: userId,
    };

    const quiz = new Quiz(quizData);
    await quiz.save();

    // İlişkili verileri popüle et
    await quiz.populate("topic", "title slug");
    await quiz.populate("lesson", "title slug");
    await quiz.populate(
      "createdBy",
      "profile.firstName profile.lastName email"
    );

    res.status(201).json({
      success: true,
      message: "Quiz başarıyla oluşturuldu",
      data: quiz,
    });
  } catch (error: any) {
    console.error("Create quiz error:", error);
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: "Benzer başlıkta quiz zaten mevcut",
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: "Quiz oluşturulurken server hatası oluştu",
    });
  }
};

// Quiz güncelle
export const updateQuiz = async (
  req: UpdateQuizRequest,
  res: Response
): Promise<void> => {
  try {
    // Validation hatalarını kontrol et
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        message: "Validation hatası",
        errors: errors.array(),
      });
      return;
    }

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz || !quiz.isActive) {
      res.status(404).json({
        success: false,
        message: "Quiz bulunamadı",
      });
      return;
    }

    // String ID'yi ObjectId'ye çevir
    const userId = new Types.ObjectId(req.user!.id);

    const updateData = {
      ...req.body,
      lastUpdatedBy: userId,
    };

    const updatedQuiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate("topic", "title slug")
      .populate("lesson", "title slug")
      .populate("createdBy", "profile.firstName profile.lastName email")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName email");

    res.status(200).json({
      success: true,
      message: "Quiz başarıyla güncellendi",
      data: updatedQuiz,
    });
  } catch (error: any) {
    console.error("Update quiz error:", error);
    if (error.name === "CastError") {
      res.status(400).json({
        success: false,
        message: "Geçersiz quiz ID",
      });
      return;
    }
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: "Benzer başlıkta quiz zaten mevcut",
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: "Quiz güncellenirken server hatası oluştu",
    });
  }
};

// Quiz sil (soft delete)
export const deleteQuiz = async (
  req: DeleteQuizRequest,
  res: Response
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

    // String ID'yi ObjectId'ye çevir
    const userId = new Types.ObjectId(req.user!.id);

    // Soft delete - isActive'i false yap
    quiz.isActive = false;
    quiz.lastUpdatedBy = userId;
    await quiz.save();

    res.status(200).json({
      success: true,
      message: "Quiz başarıyla silindi",
    });
  } catch (error: any) {
    console.error("Delete quiz error:", error);
    if (error.name === "CastError") {
      res.status(400).json({
        success: false,
        message: "Geçersiz quiz ID",
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: "Quiz silinirken server hatası oluştu",
    });
  }
};

// Yayınlama durumunu değiştir
export const togglePublishStatus = async (
  req: TogglePublishStatusRequest,
  res: Response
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

    // String ID'yi ObjectId'ye çevir
    const userId = new Types.ObjectId(req.user!.id);

    quiz.isPublished = !quiz.isPublished;
    quiz.lastUpdatedBy = userId;
    await quiz.save();

    res.status(200).json({
      success: true,
      message: `Quiz ${
        quiz.isPublished ? "yayınlandı" : "yayından kaldırıldı"
      }`,
      data: { isPublished: quiz.isPublished },
    });
  } catch (error: any) {
    console.error("Toggle publish status error:", error);
    if (error.name === "CastError") {
      res.status(400).json({
        success: false,
        message: "Geçersiz quiz ID",
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: "Yayınlama durumu değiştirilirken server hatası oluştu",
    });
  }
};
