import { AchievementService } from "./achievement.service";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";
import { CreateAchievementDto } from "./achievement.types";

export const createAchievement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if ((req as any).user?.role !== "admin") {
      throw new ApiError(403, "Bu işlem için admin yetkisi gereklidir");
    }

    const achievementData: CreateAchievementDto = req.body;

    if (
      !achievementData.name ||
      !achievementData.description ||
      !achievementData.icon
    ) {
      throw new ApiError(400, "Name, description ve icon zorunludur");
    }

    const achievement = await AchievementService.createAchievement(
      achievementData
    );

    res.status(201).json({
      success: true,
      data: achievement,
      message: "Başarı oluşturuldu",
    });
  } catch (error) {
    next(error);
  }
};

export const getAllAchievements = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { category, includeInactive } = req.query;

    const achievements = await AchievementService.getAllAchievements(
      category as string,
      includeInactive !== "true"
    );

    res.json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    next(error);
  }
};

export const getAchievementProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const progress = await AchievementService.getAchievementProgress(userId);

    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserAchievements = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const achievements = await AchievementService.getUserAchievements(userId);

    res.json({
      success: true,
      data: achievements,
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

    const progress = await AchievementService.getUserProgress(userId);

    res.json({
      success: true,
      data: progress,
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

    const stats = await AchievementService.getUserStats(userId);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getLeaderboard = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { limit } = req.query;

    const leaderboard = await AchievementService.getLeaderboard(
      parseInt(limit as string) || 50
    );

    res.json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAchievement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if ((req as any).user?.role !== "admin") {
      throw new ApiError(403, "Bu işlem için admin yetkisi gereklidir");
    }

    const { id } = req.params;
    const updateData = req.body;

    if (!id) {
      throw new ApiError(400, "Achievement ID gereklidir");
    }

    const achievement = await AchievementService.updateAchievement(
      id,
      updateData
    );

    res.json({
      success: true,
      data: achievement,
      message: "Başarı güncellendi",
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAchievement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if ((req as any).user?.role !== "admin") {
      throw new ApiError(403, "Bu işlem için admin yetkisi gereklidir");
    }

    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Achievement ID gereklidir");
    }

    await AchievementService.deleteAchievement(id);

    res.json({
      success: true,
      message: "Başarı silindi",
    });
  } catch (error) {
    next(error);
  }
};

export const checkAchievements = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const awarded = await AchievementService.checkAndAwardAchievements(userId);

    res.json({
      success: true,
      data: awarded,
      message:
        awarded.length > 0 ? "Yeni başarılar kazanıldı!" : "Yeni başarı yok",
    });
  } catch (error) {
    next(error);
  }
};

// YENİ EKLENEN ROUTE
export const canAttemptQuiz = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { quizId, maxAttempts = 3 } = req.body;

    if (!userId || !quizId) {
      throw new ApiError(400, "User ID ve quiz ID gereklidir");
    }

    const canAttempt = await AchievementService.canUserAttemptQuiz(
      userId,
      quizId,
      maxAttempts
    );

    res.json({
      success: true,
      canAttempt,
    });
  } catch (error) {
    next(error);
  }
};
