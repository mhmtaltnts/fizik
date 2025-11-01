import { LearningPathService } from "./learning-path.service";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";
import {
  CreateLearningPathDto,
  UpdateLearningPathDto,
  LearningPathFilters,
} from "./types/learning-path.types";

export const createLearningPath = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const learningPathData: CreateLearningPathDto = req.body;

    // Validation
    if (
      !learningPathData.title ||
      !learningPathData.description ||
      !learningPathData.grade
    ) {
      throw new ApiError(400, "Title, description ve grade zorunludur");
    }

    if (!learningPathData.steps || learningPathData.steps.length === 0) {
      throw new ApiError(400, "En az bir step gereklidir");
    }

    if (learningPathData.grade < 1 || learningPathData.grade > 12) {
      throw new ApiError(400, "Grade 1-12 arasında olmalıdır");
    }

    const learningPath = await LearningPathService.createLearningPath(
      learningPathData,
      userId
    );

    res.status(201).json({
      success: true,
      data: learningPath,
      message: "Learning path başarıyla oluşturuldu",
    });
  } catch (error) {
    next(error);
  }
};

export const getLearningPath = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!id) {
      throw new ApiError(400, "Learning path ID gereklidir");
    }

    const learningPath = await LearningPathService.getLearningPathById(id);

    if (!learningPath) {
      throw new ApiError(404, "Learning path bulunamadı");
    }

    // Check if user can access unpublished learning path
    if (
      !learningPath.isPublished &&
      (!userId || (req as any).user?.role === "student")
    ) {
      throw new ApiError(403, "Bu learning path'e erişim izniniz yok");
    }

    // Add user progress if user is authenticated
    if (userId) {
      const userProgress = await LearningPathService.getUserProgress(
        id,
        userId
      );
      (learningPath as any).userProgress = userProgress;
    }

    res.json({
      success: true,
      data: learningPath,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllLearningPaths = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      grade,
      difficulty,
      isPublished,
      isActive,
      search,
      createdBy,
      page = 1,
      limit = 10,
    } = req.query;

    const filters: LearningPathFilters = {};

    if (grade) {
      if (Array.isArray(grade)) {
        filters.grade = grade.map((g) => parseInt(g as string));
      } else {
        filters.grade = parseInt(grade as string);
      }
    }

    if (difficulty) filters.difficulty = difficulty as string;
    if (isPublished !== undefined) filters.isPublished = isPublished === "true";
    if (isActive !== undefined) filters.isActive = isActive === "true";
    if (search) filters.search = search as string;
    if (createdBy) filters.createdBy = createdBy as string;

    const result = await LearningPathService.getAllLearningPaths(
      filters,
      parseInt(page as string),
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const updateLearningPath = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Learning path ID gereklidir");
    }

    const updateData: UpdateLearningPathDto = {
      ...req.body,
      lastUpdatedBy: userId,
    };

    const learningPath = await LearningPathService.updateLearningPath(
      id,
      updateData
    );

    res.json({
      success: true,
      data: learningPath,
      message: "Learning path başarıyla güncellendi",
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLearningPath = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Learning path ID gereklidir");
    }

    const learningPath = await LearningPathService.deleteLearningPath(id);

    res.json({
      success: true,
      data: learningPath,
      message: "Learning path başarıyla silindi",
    });
  } catch (error) {
    next(error);
  }
};

export const publishLearningPath = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Learning path ID gereklidir");
    }

    const learningPath = await LearningPathService.publishLearningPath(id);

    res.json({
      success: true,
      data: learningPath,
      message: "Learning path yayınlandı",
    });
  } catch (error) {
    next(error);
  }
};

export const unpublishLearningPath = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Learning path ID gereklidir");
    }

    const learningPath = await LearningPathService.unpublishLearningPath(id);

    res.json({
      success: true,
      data: learningPath,
      message: "Learning path yayından kaldırıldı",
    });
  } catch (error) {
    next(error);
  }
};

export const enrollUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Learning path ID gereklidir");
    }

    const enrollment = await LearningPathService.enrollUser(id, userId);

    res.json({
      success: true,
      data: enrollment,
      message: "Learning path'e başarıyla kaydoldunuz",
    });
  } catch (error) {
    next(error);
  }
};

export const getUserProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Learning path ID gereklidir");
    }

    const progress = await LearningPathService.getUserProgress(id, userId);

    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    const { stepIndex, completed, timeSpent, xpEarned } = req.body;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Learning path ID gereklidir");
    }

    if (stepIndex === undefined || completed === undefined) {
      throw new ApiError(400, "stepIndex ve completed gereklidir");
    }

    const progress = await LearningPathService.updateProgress(
      id,
      userId,
      stepIndex,
      completed,
      timeSpent || 0,
      xpEarned || 0
    );

    res.json({
      success: true,
      data: progress,
      message: "İlerleme kaydedildi",
    });
  } catch (error) {
    next(error);
  }
};

export const getMyLearningPaths = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { page = 1, limit = 10 } = req.query;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const result = await LearningPathService.getUserLearningPaths(
      userId,
      parseInt(page as string),
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getRecommendedLearningPaths = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { limit = 5 } = req.query;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const recommendations =
      await LearningPathService.getRecommendedLearningPaths(
        userId,
        parseInt(limit as string)
      );

    res.json({
      success: true,
      data: recommendations,
    });
  } catch (error) {
    next(error);
  }
};

export const getLearningPathAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Learning path ID gereklidir");
    }

    const analytics = await LearningPathService.getLearningPathAnalytics(id);

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};

export const searchLearningPaths = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q) {
      throw new ApiError(400, "Arama sorgusu gereklidir");
    }

    const learningPaths = await LearningPathService.searchLearningPaths(
      q as string,
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: learningPaths,
    });
  } catch (error) {
    next(error);
  }
};

export const getPopularLearningPaths = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { limit = 10 } = req.query;

    const learningPaths = await LearningPathService.getPopularLearningPaths(
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: learningPaths,
    });
  } catch (error) {
    next(error);
  }
};

export const getLearningPathsByGrade = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { grade } = req.params;
    const { onlyPublished = "true" } = req.query;

    if (!grade) {
      throw new ApiError(400, "Grade gereklidir");
    }

    const learningPaths = await LearningPathService.getLearningPathsByGrade(
      parseInt(grade),
      onlyPublished === "true"
    );

    res.json({
      success: true,
      data: learningPaths,
    });
  } catch (error) {
    next(error);
  }
};
