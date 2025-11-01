import { ActivityService } from "./activity.service";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";
import { StatsService } from "../stats/stats.service";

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

    const activity = await ActivityService.getUserActivity(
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

    const userStats = await ActivityService.getUserStats(userId);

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

    const progress = await ActivityService.getUserProgress(userId);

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

    const patterns = await ActivityService.getUserLearningPatterns(userId);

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

    const streak = await ActivityService.calculateUserStreak(userId);

    res.json({
      success: true,
      data: { streak },
    });
  } catch (error) {
    next(error);
  }
};

export const getDailyActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { date } = req.query;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const targetDate = date ? new Date(date as string) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const dailyActivity = await ActivityService.getDailyActivity(
      userId,
      targetDate
    );

    res.json({
      success: true,
      data: dailyActivity,
    });
  } catch (error) {
    next(error);
  }
};

export const getWeeklySummary = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { week } = req.query; // ISO week format: "2023-W45"

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const weeklySummary = await ActivityService.getWeeklySummary(
      userId,
      week as string
    );

    res.json({
      success: true,
      data: weeklySummary,
    });
  } catch (error) {
    next(error);
  }
};

export const getMonthlyReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { year, month } = req.query; // year: "2023", month: "10" (0-11)

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const monthlyReport = await ActivityService.getMonthlyReport(
      userId,
      parseInt(year as string) || new Date().getFullYear(),
      parseInt(month as string) || new Date().getMonth()
    );

    res.json({
      success: true,
      data: monthlyReport,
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
    const { type = "weekly", limit = 20 } = req.query;

    const leaderboard = await ActivityService.getLeaderboard(
      type as "daily" | "weekly" | "monthly" | "all",
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: leaderboard,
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

    const achievements = await ActivityService.getUserAchievements(userId);

    res.json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudyAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { days = 30 } = req.query;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const analytics = await ActivityService.getStudyAnalytics(
      userId,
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