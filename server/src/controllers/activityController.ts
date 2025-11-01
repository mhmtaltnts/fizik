import { StatsService } from "@/services/statsService";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";

// ... mevcut metodlar ...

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
