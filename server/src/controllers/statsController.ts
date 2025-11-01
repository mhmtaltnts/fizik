import { StatsService } from "@/services/statsService";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";

export const trackView = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entityType, entityId } = req.body;

    if (!entityType || !entityId) {
      throw new ApiError(400, "entityType ve entityId gereklidir");
    }

    if (!["topic", "lesson", "quiz"].includes(entityType)) {
      throw new ApiError(400, "Geçersiz entityType");
    }

    const result = await StatsService.trackView(entityType, entityId, req);

    res.json({
      success: true,
      data: result,
      message: "Görüntüleme kaydedildi",
    });
  } catch (error) {
    next(error);
  }
};

export const trackCompletion = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entityType, entityId, timeSpent, score } = req.body;

    if (!entityType || !entityId) {
      throw new ApiError(400, "entityType ve entityId gereklidir");
    }

    if (!["lesson", "quiz"].includes(entityType)) {
      throw new ApiError(
        400,
        "Geçersiz entityType. Sadece 'lesson' veya 'quiz' olabilir"
      );
    }

    await StatsService.trackCompletion(
      entityType,
      entityId,
      req,
      timeSpent,
      score
    );

    res.json({
      success: true,
      message: "Tamamlama kaydedildi",
    });
  } catch (error) {
    next(error);
  }
};

export const recordQuizAttempt = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { quizId, score, passed, timeSpent } = req.body;

    if (!quizId || score === undefined || passed === undefined) {
      throw new ApiError(400, "quizId, score ve passed gereklidir");
    }

    if (typeof score !== "number" || score < 0 || score > 100) {
      throw new ApiError(400, "Score 0-100 arasında olmalıdır");
    }

    if (typeof passed !== "boolean") {
      throw new ApiError(400, "Passed boolean olmalıdır");
    }

    await StatsService.recordQuizAttempt(
      quizId,
      req,
      score,
      passed,
      timeSpent || 0
    );

    res.json({
      success: true,
      message: "Quiz denemesi kaydedildi",
    });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entityType, entityId } = req.params;

    if (!entityType || !entityId) {
      throw new ApiError(400, "entityType ve entityId gereklidir");
    }

    if (!["topic", "lesson", "quiz"].includes(entityType)) {
      throw new ApiError(400, "Geçersiz entityType");
    }

    const stats = await StatsService.getStats(
      entityType as "topic" | "lesson" | "quiz",
      entityId
    );

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getPopularContent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entityType } = req.params;

    if (!entityType) {
      throw new ApiError(400, "entityType gereklidir");
    }

    if (!["topic", "lesson", "quiz"].includes(entityType)) {
      throw new ApiError(400, "Geçersiz entityType");
    }

    const { limit, timeRange } = req.query;

    const content = await StatsService.getPopularContent(
      entityType as any,
      parseInt(limit as string) || 10,
      timeRange as any
    );

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlatformAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!(req as any).user?.isAdmin) {
      throw new ApiError(403, "Bu işlem için yetkiniz yok");
    }

    const analytics = await StatsService.getPlatformAnalytics();

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { limit } = req.query;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const activity = await StatsService.getUserActivity(
      userId,
      parseInt(limit as string) || 20
    );

    res.json({
      success: true,
      data: activity,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const userStats = await StatsService.getUserStats(userId);

    res.json({
      success: true,
      data: userStats,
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
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const progress = await StatsService.getUserProgress(userId);

    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

export const getLearningPatterns = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const patterns = await StatsService.getUserLearningPatterns(userId);

    res.json({
      success: true,
      data: patterns,
    });
  } catch (error) {
    next(error);
  }
};

export const updateStreak = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const streak = await StatsService.calculateUserStreak(userId);

    res.json({
      success: true,
      data: { streak },
    });
  } catch (error) {
    next(error);
  }
};

export const getRatingAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entityType, entityId } = req.params;

    if (entityType !== "lesson") {
      throw new ApiError(400, "Rating analitiği sadece lesson'lar için mevcut");
    }

    const analytics = await StatsService.getRatingAnalytics(
      entityType,
      entityId as string
    );

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};

export const getEngagementMetrics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entityType, entityId } = req.params;
    const { days } = req.query;

    if (
      !["topic", "lesson", "quiz"].includes(
        entityType as "topic" | "lesson" | "quiz"
      )
    ) {
      throw new ApiError(400, "Geçersiz entityType");
    }

    const metrics = await StatsService.getEngagementMetrics(
      entityType as "topic" | "lesson" | "quiz",
      entityId as string,
      parseInt(days as string) || 30
    );

    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    next(error);
  }
};

export const getTimeSeriesData = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entityType, entityId } = req.params;
    const { days } = req.query;

    if (
      !["topic", "lesson", "quiz"].includes(
        entityType as "topic" | "lesson" | "quiz"
      )
    ) {
      throw new ApiError(400, "Geçersiz entityType");
    }

    const timeSeries = await StatsService.getTimeSeriesData(
      entityType as "topic" | "lesson" | "quiz",
      entityId as string,
      parseInt(days as string) || 7
    );

    res.json({
      success: true,
      data: timeSeries,
    });
  } catch (error) {
    next(error);
  }
};

export const getTopRatedContent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entityType } = req.params;
    const { limit, minRatings } = req.query;

    if (entityType !== "lesson") {
      throw new ApiError(400, "Top rated içerik sadece lesson'lar için mevcut");
    }

    const content = await StatsService.getTopRatedContent(
      entityType,
      parseInt(limit as string) || 10,
      parseInt(minRatings as string) || 5
    );

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    next(error);
  }
};

export const getMostEngagingContent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entityType } = req.params;
    const { limit } = req.query;

    if (
      !["topic", "lesson", "quiz"].includes(
        entityType as "topic" | "lesson" | "quiz"
      )
    ) {
      throw new ApiError(400, "Geçersiz entityType");
    }

    const content = await StatsService.getMostEngagingContent(
      entityType as "topic" | "lesson" | "quiz",
      parseInt(limit as string) || 10
    );

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    next(error);
  }
};
