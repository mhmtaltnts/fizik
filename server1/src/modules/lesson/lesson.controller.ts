import { LessonService } from "./lesson.service";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";
import {
  CreateLessonDto,
  UpdateLessonDto,
  LessonFilters,
} from "./types/lesson.types";

export const createLesson = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const lessonData: CreateLessonDto = req.body;

    // Validation
    if (!lessonData.title || !lessonData.description || !lessonData.topic) {
      throw new ApiError(400, "Title, description ve topic zorunludur");
    }

    if (lessonData.estimatedDuration && lessonData.estimatedDuration <= 0) {
      throw new ApiError(400, "Estimated duration 0'dan büyük olmalıdır");
    }

    const lesson = await LessonService.createLesson(lessonData, userId);

    res.status(201).json({
      success: true,
      data: lesson,
      message: "Ders başarıyla oluşturuldu",
    });
  } catch (error) {
    next(error);
  }
};

export const getLesson = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!id) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const lesson = await LessonService.getLessonById(id);

    if (!lesson) {
      throw new ApiError(404, "Ders bulunamadı");
    }

    // Check if user can access unpublished lesson
    if (
      !lesson.isPublished &&
      (!userId || (req as any).user?.role === "student")
    ) {
      throw new ApiError(403, "Bu derse erişim izniniz yok");
    }

    res.json({
      success: true,
      data: lesson,
    });
  } catch (error) {
    next(error);
  }
};

export const getLessonBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { slug } = req.params;
    const userId = (req as any).user?.id;

    if (!slug) {
      throw new ApiError(400, "Lesson slug gereklidir");
    }

    const lesson = await LessonService.getLessonBySlug(slug);

    if (!lesson) {
      throw new ApiError(404, "Ders bulunamadı");
    }

    res.json({
      success: true,
      data: lesson,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllLessons = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      topic,
      difficulty,
      isPublished,
      isActive,
      search,
      hasMedia,
      hasFormulas,
      hasExamples,
      page = 1,
      limit = 10,
    } = req.query;

    const filters: LessonFilters = {};

    if (topic) filters.topic = topic as string;
    if (difficulty) filters.difficulty = difficulty as string;
    if (isPublished !== undefined) filters.isPublished = isPublished === "true";
    if (isActive !== undefined) filters.isActive = isActive === "true";
    if (search) filters.search = search as string;
    if (hasMedia !== undefined) filters.hasMedia = hasMedia === "true";
    if (hasFormulas !== undefined) filters.hasFormulas = hasFormulas === "true";
    if (hasExamples !== undefined) filters.hasExamples = hasExamples === "true";

    const result = await LessonService.getAllLessons(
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

export const updateLesson = async (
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
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const updateData: UpdateLessonDto = {
      ...req.body,
      lastUpdatedBy: userId,
    };

    const lesson = await LessonService.updateLesson(id, updateData);

    res.json({
      success: true,
      data: lesson,
      message: "Ders başarıyla güncellendi",
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLesson = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const lesson = await LessonService.deleteLesson(id);

    res.json({
      success: true,
      data: lesson,
      message: "Ders başarıyla silindi",
    });
  } catch (error) {
    next(error);
  }
};

export const publishLesson = async (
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
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const lesson = await LessonService.publishLesson(id, userId);

    res.json({
      success: true,
      data: lesson,
      message: "Ders yayınlandı",
    });
  } catch (error) {
    next(error);
  }
};

export const unpublishLesson = async (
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
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const lesson = await LessonService.unpublishLesson(id, userId);

    res.json({
      success: true,
      data: lesson,
      message: "Ders yayından kaldırıldı",
    });
  } catch (error) {
    next(error);
  }
};

export const getLessonsByTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { topicId } = req.params;
    const { onlyPublished = "true" } = req.query;

    if (!topicId) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const lessons = await LessonService.getLessonsByTopic(
      topicId,
      onlyPublished === "true"
    );

    res.json({
      success: true,
      data: lessons,
    });
  } catch (error) {
    next(error);
  }
};

export const getLessonProgress = async (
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
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const progress = await LessonService.getLessonProgress(id, userId);

    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

export const updateLessonProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    const { progress, completed, timeSpent, currentStep } = req.body;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const lessonProgress = await LessonService.updateLessonProgress(
      id,
      userId,
      {
        progress,
        completed,
        timeSpent,
        currentStep,
      }
    );

    res.json({
      success: true,
      data: lessonProgress,
      message: "İlerleme kaydedildi",
    });
  } catch (error) {
    next(error);
  }
};

export const recordLessonView = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    await LessonService.recordLessonView(id, req);

    res.json({
      success: true,
      message: "Görüntüleme kaydedildi",
    });
  } catch (error) {
    next(error);
  }
};

export const recordLessonCompletion = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { completionTime } = req.body;

    if (!id) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    if (!completionTime || completionTime <= 0) {
      throw new ApiError(400, "Geçerli bir completion time gereklidir");
    }

    await LessonService.recordLessonCompletion(id, req, completionTime);

    res.json({
      success: true,
      message: "Ders tamamlama kaydedildi",
    });
  } catch (error) {
    next(error);
  }
};

export const searchLessons = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q) {
      throw new ApiError(400, "Arama sorgusu gereklidir");
    }

    const lessons = await LessonService.searchLessons(
      q as string,
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: lessons,
    });
  } catch (error) {
    next(error);
  }
};

export const getPopularLessons = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { limit = 10 } = req.query;

    const lessons = await LessonService.getPopularLessons(
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: lessons,
    });
  } catch (error) {
    next(error);
  }
};

export const getNextLesson = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const nextLesson = await LessonService.getNextLesson(id);

    res.json({
      success: true,
      data: nextLesson,
    });
  } catch (error) {
    next(error);
  }
};

export const getPreviousLesson = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const previousLesson = await LessonService.getPreviousLesson(id);

    res.json({
      success: true,
      data: previousLesson,
    });
  } catch (error) {
    next(error);
  }
};

export const getLessonAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    if (!id) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const analytics = await LessonService.getLessonAnalytics(
      id,
      parseInt(days as string)
    );

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};

export const getLessonEngagementReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const report = await LessonService.getLessonEngagementReport(id);

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

export const reorderLessons = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { topicId } = req.params;
    const { lessonOrders } = req.body;

    if (!topicId) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    if (!lessonOrders || !Array.isArray(lessonOrders)) {
      throw new ApiError(400, "Geçerli lesson orders gereklidir");
    }

    const lessons = await LessonService.reorderLessons(topicId, lessonOrders);

    res.json({
      success: true,
      data: lessons,
      message: "Ders sıralaması güncellendi",
    });
  } catch (error) {
    next(error);
  }
};

export const getLessonsWithLowEngagement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { threshold = 30 } = req.query;

    const lessons = await LessonService.getLessonsWithLowEngagement(
      parseInt(threshold as string)
    );

    res.json({
      success: true,
      data: lessons,
    });
  } catch (error) {
    next(error);
  }
};