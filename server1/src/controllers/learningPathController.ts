import { NextFunction, Request, Response } from "express";
import LearningPath from "../models/LearningPath.js";
import Lesson from "../models/Lesson.js";
import { Quiz } from "../models/Quiz.js";
import Topic from "../models/Topic.js";
import { AuthenticatedRequest } from "../types/auth.js";
import ApiError from "@/utils/ApiError.js";

// Types

interface FilterOptions {
  grade?: string;
  difficulty?: string;
  isPublished?: boolean;
  isActive?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
}

interface LearningPathStep {
  type: string;
  resourceId: string;
}

interface ProgressUpdateRequest {
  stepIndex: number;
  completed: boolean;
}

// Response interfaces
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  totalPages?: number;
  currentPage?: number;
  error?: string;
}

// @desc    Tüm öğrenme yollarını getir
// @route   GET /api/learning-paths
// @access  Public
export const getAllLearningPaths = async (
  req: Request,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const {
      grade,
      difficulty,
      isPublished,
      isActive,
      page = 1,
      limit = 10,
      sort = "-createdAt",
    } = req.query;

    const filter: any = {};
    if (grade) filter.grade = grade;
    if (difficulty) filter.difficulty = difficulty;
    if (isPublished !== undefined) filter.isPublished = isPublished === "true";
    if (isActive !== undefined) filter.isActive = isActive === "true";

    const learningPaths = await LearningPath.find(filter)
      .populate("createdBy", "profile.firstName profile.lastName")
      .sort(sort as string)
      .limit(Number(limit) * 1)
      .skip((Number(page) - 1) * Number(limit))
      .exec();

    const count = await LearningPath.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: learningPaths.length,
      totalPages: Math.ceil(count / Number(limit)),
      currentPage: Number(page),
      data: learningPaths,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Öğrenme yolları getirilemedi",
      error: error.message,
    });
  }
};

// @desc    Belirli bir öğrenme yolunu getir
// @route   GET /api/learning-paths/:id
// @access  Public
export const getLearningPathById = async (
  req: Request,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const learningPath = await LearningPath.findById(req.params.id)
      .populate(
        "createdBy",
        "profile.firstName profile.lastName profile.avatar"
      )
      .populate({
        path: "steps.resourceId",
        select: "title description difficulty estimatedDuration",
      });

    if (!learningPath) {
      res.status(404).json({
        success: false,
        message: "Öğrenme yolu bulunamadı",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: learningPath,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Öğrenme yolu getirilemedi",
      error: error.message,
    });
  }
};

// @desc    Yeni öğrenme yolu oluştur
// @route   POST /api/learning-paths
// @access  Private (Teacher/Admin)
export const createLearningPath = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const learningPathData = {
      ...req.body,
      createdBy: req.user?.id,
    };

    // Adımları doğrula
    if (learningPathData.steps && learningPathData.steps.length > 0) {
      for (const step of learningPathData.steps as LearningPathStep[]) {
        let resource;
        if (step.type === "lesson") {
          resource = await Lesson.findById(step.resourceId);
        } else if (step.type === "quiz") {
          resource = await Quiz.findById(step.resourceId);
        } else if (step.type === "topic") {
          resource = await Topic.findById(step.resourceId);
        }

        if (!resource) {
          res.status(404).json({
            success: false,
            message: `${step.type} kaynağı bulunamadı: ${step.resourceId}`,
          });
          return;
        }
      }
    }

    const learningPath = await LearningPath.create(learningPathData);

    res.status(201).json({
      success: true,
      message: "Öğrenme yolu başarıyla oluşturuldu",
      data: learningPath,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Öğrenme yolu oluşturulamadı",
      error: error.message,
    });
  }
};

// @desc    Öğrenme yolunu güncelle
// @route   PUT /api/learning-paths/:id
// @access  Private (Teacher/Admin)
export const updateLearningPath = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    let learningPath = await LearningPath.findById(req.params.id);

    if (!learningPath) {
      res.status(404).json({
        success: false,
        message: "Öğrenme yolu bulunamadı",
      });
      return;
    }

    // Yetki kontrolü
    if (
      learningPath.createdBy.toString() !== req.user?.id &&
      req.user?.role !== "admin"
    ) {
      res.status(403).json({
        success: false,
        message: "Bu işlem için yetkiniz yok",
      });
      return;
    }

    learningPath = await LearningPath.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Öğrenme yolu güncellendi",
      data: learningPath,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Öğrenme yolu güncellenemedi",
      error: error.message,
    });
  }
};

// @desc    Öğrenme yolunu sil
// @route   DELETE /api/learning-paths/:id
// @access  Private (Admin)
export const deleteLearningPath = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const learningPath = await LearningPath.findById(req.params.id);

    if (!learningPath) {
      res.status(404).json({
        success: false,
        message: "Öğrenme yolu bulunamadı",
      });
      return;
    }

    await learningPath.deleteOne();

    res.status(200).json({
      success: true,
      message: "Öğrenme yolu silindi",
      data: {},
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Öğrenme yolu silinemedi",
      error: error.message,
    });
  }
};

// @desc    Öğrenme yoluna kayıt ol
// @route   POST /api/learning-paths/:id/enroll
// @access  Private (Student)
export const enrollLearningPath = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const learningPath = await LearningPath.findById(req.params.id);

    if (!learningPath) {
      res.status(404).json({
        success: false,
        message: "Öğrenme yolu bulunamadı",
      });
      return;
    }

    if (!learningPath.isPublished || !learningPath.isActive) {
      res.status(400).json({
        success: false,
        message: "Bu öğrenme yolu şu anda aktif değil",
      });
      return;
    }

    // Kayıt sayısını artır
    learningPath.stats.enrolledUsers += 1;
    await learningPath.save();

    res.status(200).json({
      success: true,
      message: "Öğrenme yoluna başarıyla kayıt oldunuz",
      data: learningPath,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Kayıt işlemi başarısız",
      error: error.message,
    });
  }
};

// @desc    Öğrenme yolu ilerleme durumunu güncelle
// @route   POST /api/learning-paths/:id/progress
// @access  Private (Student)
export const updateProgress = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const { stepIndex, completed } = req.body as ProgressUpdateRequest;
    const learningPath = await LearningPath.findById(req.params.id);

    if (!learningPath) {
      res.status(404).json({
        success: false,
        message: "Öğrenme yolu bulunamadı",
      });
      return;
    }

    // İlerleme kaydı oluşturma/güncelleme mantığı
    // Bu kısım UserProgress modeli ile genişletilebilir

    res.status(200).json({
      success: true,
      message: "İlerleme güncellendi",
      data: {
        stepIndex,
        completed,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "İlerleme güncellenemedi",
      error: error.message,
    });
  }
};

// @desc    Öğrenme yolunun istatistiklerini getir
// @route   GET /api/learning-paths/:id/stats
// @access  Private (Teacher/Admin)
export const getLearningPathStats = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const learningPath = await LearningPath.findById(req.params.id);

    if (!learningPath) {
      res.status(404).json({
        success: false,
        message: "Öğrenme yolu bulunamadı",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        stats: learningPath.stats,
        totalDuration: learningPath.totalDuration,
        totalXP: learningPath.totalXP,
        completionRate: learningPath.completionRate,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "İstatistikler getirilemedi",
      error: error.message,
    });
  }
};

// @desc    Sınıfa göre öğrenme yollarını getir
// @route   GET /api/learning-paths/grade/:grade
// @access  Public
export const getLearningPathsByGrade = async (
  req: Request,
  res: Response<ApiResponse<any>>,
  next: NextFunction
): Promise<void> => {
  try {
    const { grade } = req.params;

    if (!grade) {      
      throw new ApiError(400, "Sınıf belirtilmedi");
    }

    const learningPaths = await LearningPath.find({
      grade: parseInt(grade),
      isPublished: true,
      isActive: true,
    })
      .populate("createdBy", "profile.firstName profile.lastName")
      .sort("-stats.enrolledUsers");

    res.status(200).json({
      success: true,
      count: learningPaths.length,
      data: learningPaths,
    });
  } catch (error: any) {
    next(error);
  }
};

// @desc    Popüler öğrenme yollarını getir
// @route   GET /api/learning-paths/popular
// @access  Public
export const getPopularLearningPaths = async (
  req: Request,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const { limit = 5 } = req.query;

    const learningPaths = await LearningPath.find({
      isPublished: true,
      isActive: true,
    })
      .sort("-stats.enrolledUsers -stats.averageRating")
      .limit(Number(limit))
      .populate("createdBy", "profile.firstName profile.lastName");

    res.status(200).json({
      success: true,
      count: learningPaths.length,
      data: learningPaths,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Popüler öğrenme yolları getirilemedi",
      error: error.message,
    });
  }
};

// @desc    Öğrenme yolunu yayınla/yayından kaldır
// @route   PATCH /api/learning-paths/:id/publish
// @access  Private (Teacher/Admin)
export const togglePublish = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const learningPath = await LearningPath.findById(req.params.id);

    if (!learningPath) {
      res.status(404).json({
        success: false,
        message: "Öğrenme yolu bulunamadı",
      });
      return;
    }

    // Yetki kontrolü
    if (
      learningPath.createdBy.toString() !== req.user?.id &&
      req.user?.role !== "admin"
    ) {
      res.status(403).json({
        success: false,
        message: "Bu işlem için yetkiniz yok",
      });
      return;
    }

    learningPath.isPublished = !learningPath.isPublished;
    await learningPath.save();

    res.status(200).json({
      success: true,
      message: `Öğrenme yolu ${
        learningPath.isPublished ? "yayınlandı" : "yayından kaldırıldı"
      }`,
      data: learningPath,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "İşlem başarısız",
      error: error.message,
    });
  }
};
