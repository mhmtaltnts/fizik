// ==================== services/statsService.ts ====================
import Stats from "@/models/Stats";
import ViewLog from "@/models/ViewLog";
import Engagement from "@/models/Engagement";
import DailyActivity from "@/models/DailyActivity";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";
import { Review } from "@/models/Review";
import { JWTStatsHelper } from "@/utils/jwtStatsHelper";
import { Types } from "mongoose";

export class StatsService {
  // ==================== VIEW TRACKING ====================
  static async trackView(
    entityType: "topic" | "lesson" | "quiz",
    entityId: string,
    req: Request
  ) {
    const userId = (req as any).user?.id;
    const deviceId = JWTStatsHelper.generateDeviceId(req);
    const userAgent = req.get("User-Agent") || "";
    const ipAddress = JWTStatsHelper.getClientIp(req);

    // 24 saat içinde aynı görüntüleme kontrolü
    const hasViewed = await JWTStatsHelper.hasUserViewedRecently(
      userId,
      deviceId,
      entityType,
      entityId,
      24
    );

    if (hasViewed) {
      const stats = await Stats.findOne({
        entityType,
        entityId: new Types.ObjectId(entityId),
      });
      return {
        viewCount: stats?.viewCount || 0,
        uniqueViewers: stats?.uniqueViewers || 0,
      };
    }

    // View log kaydet
    await ViewLog.create({
      userId: userId ? new Types.ObjectId(userId) : undefined,
      entityType,
      entityId: new Types.ObjectId(entityId),
      userAgent,
      ipAddress,
      deviceId,
      viewedAt: new Date(),
    });

    // Stats güncelle
    const stats = await Stats.findOneAndUpdate(
      { entityType, entityId: new Types.ObjectId(entityId) },
      {
        $inc: { viewCount: 1 },
        $set: { lastUpdated: new Date() },
      },
      { upsert: true, new: true }
    );

    // Unique viewers güncelle
    const uniqueViewers = await JWTStatsHelper.updateUniqueViewers(
      entityType,
      entityId,
      userId,
      deviceId
    );

    // Authenticated user için engagement ve daily activity
    if (userId) {
      await Engagement.create({
        userId: new Types.ObjectId(userId),
        entityType,
        entityId: new Types.ObjectId(entityId),
        action: "view",
        metadata: { userAgent, ipAddress },
      });

      await this.recordDailyActivity(userId, "view", entityType, entityId, {
        duration: 0,
      });
    }

    return { viewCount: stats.viewCount, uniqueViewers };
  }

  // ==================== COMPLETION TRACKING ====================
  static async trackCompletion(
    entityType: "lesson" | "quiz",
    entityId: string,
    req: Request,
    timeSpent: number = 0,
    score?: number
  ) {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new Error("Tamamlama işlemi için giriş yapmalısınız");
    }

    const deviceId = JWTStatsHelper.generateDeviceId(req);

    // View log güncelle
    await ViewLog.findOneAndUpdate(
      {
        $or: [{ userId: new Types.ObjectId(userId) }, { deviceId }],
        entityType,
        entityId: new Types.ObjectId(entityId),
        completed: false,
      },
      { completed: true, timeSpent },
      { sort: { viewedAt: -1 } }
    );

    // Stats güncelle
    await Stats.findOneAndUpdate(
      { entityType, entityId: new Types.ObjectId(entityId) },
      {
        $inc: { completionCount: 1 },
        $set: { lastUpdated: new Date() },
      },
      { upsert: true }
    );

    // Engagement kaydet
    await Engagement.create({
      userId: new Types.ObjectId(userId),
      entityType,
      entityId: new Types.ObjectId(entityId),
      action: "complete",
      metadata: { timeSpent, score },
    });

    // Daily activity kaydet
    await this.recordDailyActivity(userId, "complete", entityType, entityId, {
      duration: timeSpent,
      xpEarned: this.calculateCompletionXP(entityType, score),
      score,
    });
  }

  // ==================== QUIZ ATTEMPTS ====================
  static async recordQuizAttempt(
    quizId: string,
    req: Request,
    score: number,
    passed: boolean,
    timeSpent: number
  ) {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new Error("Quiz denemesi için giriş yapmalısınız");
    }

    const stats = await Stats.findOne({
      entityType: "quiz",
      entityId: new Types.ObjectId(quizId),
    });

    if (!stats) {
      await Stats.create({
        entityType: "quiz",
        entityId: new Types.ObjectId(quizId),
        attemptCount: 1,
        averageScore: score,
        successRate: passed ? 100 : 0,
        averageTimeSpent: timeSpent,
      });
    } else {
      const newAttemptCount = stats.attemptCount + 1;
      const newAverageScore =
        (stats.averageScore * stats.attemptCount + score) / newAttemptCount;
      const successCount = Math.round(
        (stats.successRate / 100) * stats.attemptCount
      );
      const newSuccessRate =
        ((successCount + (passed ? 1 : 0)) / newAttemptCount) * 100;
      const newAverageTime =
        (stats.averageTimeSpent * stats.attemptCount + timeSpent) /
        newAttemptCount;

      await Stats.findOneAndUpdate(
        { entityType: "quiz", entityId: new Types.ObjectId(quizId) },
        {
          attemptCount: newAttemptCount,
          averageScore: Math.round(newAverageScore * 10) / 10,
          successRate: Math.round(newSuccessRate * 10) / 10,
          averageTimeSpent: Math.round(newAverageTime),
          lastUpdated: new Date(),
        }
      );
    }

    await Engagement.create({
      userId: new Types.ObjectId(userId),
      entityType: "quiz",
      entityId: new Types.ObjectId(quizId),
      action: "attempt",
      metadata: { score, passed, timeSpent },
    });

    await this.recordDailyActivity(userId, "attempt", "quiz", quizId, {
      duration: Math.round(timeSpent / 60),
      xpEarned: this.calculateQuizXP(score, passed),
      score,
      passed,
    });
  }

  // ==================== RATING SYSTEM ====================
  static async updateLessonRating(lessonId: string) {
    const reviews = await Review.find({
      targetType: "lesson",
      targetId: new Types.ObjectId(lessonId),
      isApproved: true,
    });

    if (reviews.length === 0) {
      await Stats.findOneAndUpdate(
        { entityType: "lesson", entityId: new Types.ObjectId(lessonId) },
        {
          averageRating: 0,
          totalRatings: 0,
          ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        },
        { upsert: true }
      );
      return;
    }

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalRating / reviews.length;
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    reviews.forEach((review) => {
      distribution[review.rating as keyof typeof distribution]++;
    });

    await Stats.findOneAndUpdate(
      { entityType: "lesson", entityId: new Types.ObjectId(lessonId) },
      {
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings: reviews.length,
        ratingDistribution: distribution,
        lastUpdated: new Date(),
      },
      { upsert: true }
    );
  }

  // ==================== DAILY ACTIVITY SYSTEM ====================
  private static async recordDailyActivity(
    userId: string,
    action: "view" | "complete" | "attempt" | "review",
    entityType: "topic" | "lesson" | "quiz",
    entityId: string,
    metadata: {
      duration?: number;
      xpEarned?: number;
      score?: number;
      passed?: boolean;
    }
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activityType = this.mapActivityType(action, entityType);
    const xpEarned = metadata.xpEarned || 5;

    let dailyActivity = await DailyActivity.findOne({
      userId: new Types.ObjectId(userId),
      date: today,
    });

    if (!dailyActivity) {
      dailyActivity = await DailyActivity.create({
        userId: new Types.ObjectId(userId),
        date: today,
        activities: [],
        summary: {
          totalStudyTime: 0,
          lessonsCompleted: 0,
          quizzesCompleted: 0,
          totalXP: 0,
          streak: 0,
          totalViews: 0,
          totalEngagements: 0,
        },
      });
    }

    // Aktivite ekle
    dailyActivity.activities.push({
      type: activityType,
      resourceType: entityType,
      resourceId: new Types.ObjectId(entityId),
      duration: metadata.duration || 0,
      xpEarned,
      metadata,
      timestamp: new Date(),
    } as any);

    // Summary güncelle
    if (metadata.duration) {
      dailyActivity.summary.totalStudyTime += metadata.duration;
    }
    if (activityType === "lesson_complete") {
      dailyActivity.summary.lessonsCompleted += 1;
    }
    if (activityType === "quiz_complete") {
      dailyActivity.summary.quizzesCompleted += 1;
    }
    if (activityType.includes("view")) {
      dailyActivity.summary.totalViews += 1;
    }
    dailyActivity.summary.totalEngagements += 1;
    dailyActivity.summary.totalXP += xpEarned;

    await dailyActivity.save();
  }

  private static mapActivityType(action: string, entityType: string) {
    const map: any = {
      view: {
        lesson: "lesson_view",
        quiz: "lesson_view",
        topic: "lesson_view",
      },
      complete: { lesson: "lesson_complete", quiz: "quiz_complete" },
      attempt: { quiz: "quiz_attempt" },
      review: { lesson: "review_created", quiz: "review_created" },
    };
    return map[action]?.[entityType] || "lesson_view";
  }

  private static calculateCompletionXP(
    entityType: string,
    score?: number
  ): number {
    let xp = entityType === "lesson" ? 25 : 30;
    if (score && score > 80) xp += 15;
    return xp;
  }

  private static calculateQuizXP(score: number, passed: boolean): number {
    let xp = passed ? 30 : 10;
    if (score > 90) xp += 20;
    else if (score > 80) xp += 15;
    return xp;
  }

  // ==================== USER STATS & REPORTS ====================
  static async getUserStats(userId: string) {
    const [totalViews, totalCompletions, totalAttempts, recentActivity] =
      await Promise.all([
        ViewLog.countDocuments({ userId: new Types.ObjectId(userId) }),
        ViewLog.countDocuments({
          userId: new Types.ObjectId(userId),
          completed: true,
        }),
        Engagement.countDocuments({
          userId: new Types.ObjectId(userId),
          action: "attempt",
        }),
        Engagement.find({ userId: new Types.ObjectId(userId) })
          .sort({ engagedAt: -1 })
          .limit(10)
          .populate("entityId", "title slug")
          .lean(),
      ]);

    return {
      totalViews,
      totalCompletions,
      totalAttempts,
      completionRate:
        totalViews > 0 ? (totalCompletions / totalViews) * 100 : 0,
      recentActivity,
    };
  }

  static async getUserProgress(userId: string) {
    const today = new Date();
    const oneWeekAgo = new Date(today);
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const [currentWeek, previousWeek, streak] = await Promise.all([
      DailyActivity.aggregate([
        {
          $match: {
            userId: new Types.ObjectId(userId),
            date: { $gte: oneWeekAgo },
          },
        },
        {
          $group: {
            _id: null,
            totalStudyTime: { $sum: "$summary.totalStudyTime" },
            totalXP: { $sum: "$summary.totalXP" },
            lessonsCompleted: { $sum: "$summary.lessonsCompleted" },
            quizzesCompleted: { $sum: "$summary.quizzesCompleted" },
            activeDays: { $sum: 1 },
          },
        },
      ]),
      DailyActivity.aggregate([
        {
          $match: {
            userId: new Types.ObjectId(userId),
            date: {
              $gte: new Date(oneWeekAgo.getTime() - 7 * 24 * 60 * 60 * 1000),
              $lt: oneWeekAgo,
            },
          },
        },
        {
          $group: {
            _id: null,
            totalStudyTime: { $sum: "$summary.totalStudyTime" },
            totalXP: { $sum: "$summary.totalXP" },
          },
        },
      ]),
      this.calculateUserStreak(userId),
    ]);

    const current = currentWeek[0] || {
      totalStudyTime: 0,
      totalXP: 0,
      lessonsCompleted: 0,
      quizzesCompleted: 0,
      activeDays: 0,
    };
    const previous = previousWeek[0] || { totalStudyTime: 0, totalXP: 0 };

    const calculateProgress = (curr: number, prev: number) => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return Math.round(((curr - prev) / prev) * 100);
    };

    return {
      currentWeek: current,
      progress: {
        studyTime: calculateProgress(
          current.totalStudyTime,
          previous.totalStudyTime
        ),
        xp: calculateProgress(current.totalXP, previous.totalXP),
      },
      streak,
    };
  }

  static async calculateUserStreak(userId: string): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let streak = 0;
    let currentDate = new Date(today);

    for (let i = 0; i < 30; i++) {
      const activity = await DailyActivity.findOne({
        userId: new Types.ObjectId(userId),
        date: currentDate,
      });

      if (activity && activity.summary.totalStudyTime >= 15) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  static async getUserLearningPatterns(userId: string) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activities = await DailyActivity.find({
      userId: new Types.ObjectId(userId),
      date: { $gte: thirtyDaysAgo },
    });

    if (activities.length === 0) {
      return {
        preferredDays: [],
        averageSessionLength: 0,
        consistencyScore: 0,
      };
    }

    const dayStats: { [key: string]: number } = {};
    let totalTime = 0;

    activities.forEach((activity) => {
      const dayName = activity.date.toLocaleDateString("tr-TR", {
        weekday: "long",
      });
      dayStats[dayName] = (dayStats[dayName] || 0) + 1;
      totalTime += activity.summary.totalStudyTime;
    });

    const preferredDays = Object.entries(dayStats)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([day]) => day);

    const last7Days = activities.filter((act) => {
      const daysDiff = Math.floor(
        (new Date().getTime() - act.date.getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysDiff <= 7;
    });

    return {
      preferredDays,
      averageSessionLength: Math.round(totalTime / activities.length),
      consistencyScore: Math.round((last7Days.length / 7) * 100),
    };
  }

  static async getUserActivity(userId: string, limit: number = 20) {
    return await Engagement.find({ userId: new Types.ObjectId(userId) })
      .sort({ engagedAt: -1 })
      .limit(limit)
      .populate("entityId", "title slug")
      .lean();
  }

  // ==================== CONTENT QUERIES ====================
  static async getStats(
    entityType: "topic" | "lesson" | "quiz",
    entityId: string
  ) {
    return await Stats.findOne({
      entityType,
      entityId: new Types.ObjectId(entityId),
    });
  }

  static async getPopularContent(
    entityType: "topic" | "lesson" | "quiz",
    limit: number = 10,
    timeRange: "day" | "week" | "month" | "all" = "all"
  ) {
    let dateFilter = {};
    const now = new Date();

    if (timeRange === "day") {
      dateFilter = {
        lastUpdated: { $gte: new Date(now.setDate(now.getDate() - 1)) },
      };
    } else if (timeRange === "week") {
      dateFilter = {
        lastUpdated: { $gte: new Date(now.setDate(now.getDate() - 7)) },
      };
    } else if (timeRange === "month") {
      dateFilter = {
        lastUpdated: { $gte: new Date(now.setMonth(now.getMonth() - 1)) },
      };
    }

    return await Stats.find({ entityType, ...dateFilter })
      .sort({ popularityScore: -1 })
      .limit(limit)
      .populate("entityId", "title slug thumbnail");
  }

  static async getRatingAnalytics(entityType: "lesson", entityId: string) {
    const stats = await Stats.findOne({ entityType, entityId });
    if (!stats) return null;

    const dist = stats.ratingDistribution;
    const total = stats.totalRatings;

    return {
      average: stats.averageRating,
      total,
      distribution: {
        1: {
          count: dist[1],
          percentage: total > 0 ? (dist[1] / total) * 100 : 0,
        },
        2: {
          count: dist[2],
          percentage: total > 0 ? (dist[2] / total) * 100 : 0,
        },
        3: {
          count: dist[3],
          percentage: total > 0 ? (dist[3] / total) * 100 : 0,
        },
        4: {
          count: dist[4],
          percentage: total > 0 ? (dist[4] / total) * 100 : 0,
        },
        5: {
          count: dist[5],
          percentage: total > 0 ? (dist[5] / total) * 100 : 0,
        },
      },
    };
  }

  static async getEngagementMetrics(
    entityType: "topic" | "lesson" | "quiz",
    entityId: string,
    days: number = 30
  ) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [views, completions, engagements] = await Promise.all([
      ViewLog.countDocuments({
        entityType,
        entityId: new Types.ObjectId(entityId),
        viewedAt: { $gte: startDate },
      }),
      ViewLog.countDocuments({
        entityType,
        entityId: new Types.ObjectId(entityId),
        completed: true,
        viewedAt: { $gte: startDate },
      }),
      Engagement.countDocuments({
        entityType,
        entityId: new Types.ObjectId(entityId),
        engagedAt: { $gte: startDate },
      }),
    ]);

    return {
      period: `${days} gün`,
      views,
      completions,
      engagements,
      completionRate: views > 0 ? (completions / views) * 100 : 0,
      engagementRate: views > 0 ? (engagements / views) * 100 : 0,
    };
  }

  static async getTimeSeriesData(
    entityType: "topic" | "lesson" | "quiz",
    entityId: string,
    days: number = 7
  ) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return await ViewLog.aggregate([
      {
        $match: {
          entityType,
          entityId: new Types.ObjectId(entityId),
          viewedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$viewedAt" } },
          views: { $sum: 1 },
          completions: { $sum: { $cond: ["$completed", 1, 0] } },
        },
      },
      {
        $project: {
          date: "$_id",
          views: 1,
          completions: 1,
          completionRate: {
            $cond: [
              { $eq: ["$views", 0] },
              0,
              { $multiply: [{ $divide: ["$completions", "$views"] }, 100] },
            ],
          },
        },
      },
      { $sort: { date: 1 } },
    ]);
  }

  static async getTopRatedContent(
    entityType: "lesson",
    limit: number = 10,
    minRatings: number = 5
  ) {
    return await Stats.find({
      entityType,
      totalRatings: { $gte: minRatings },
      averageRating: { $gt: 0 },
    })
      .sort({ averageRating: -1, totalRatings: -1 })
      .limit(limit)
      .populate("entityId", "title slug thumbnail");
  }

  static async getMostEngagingContent(
    entityType: "topic" | "lesson" | "quiz",
    limit: number = 10
  ) {
    return await Stats.find({ entityType })
      .sort({ completionCount: -1, viewCount: -1 })
      .limit(limit)
      .populate("entityId", "title slug thumbnail");
  }

  static async getPlatformAnalytics() {
    const [totalViews, totalCompletions, activeUsers] = await Promise.all([
      Stats.aggregate([
        { $group: { _id: null, total: { $sum: "$viewCount" } } },
      ]),
      Stats.aggregate([
        { $group: { _id: null, total: { $sum: "$completionCount" } } },
      ]),
      Engagement.distinct("userId"),
    ]);

    return {
      totalViews: totalViews[0]?.total || 0,
      totalCompletions: totalCompletions[0]?.total || 0,
      activeUsers: activeUsers.length,
    };
  }

  static getLearningPatterns = async (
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

  static updateStreak = async (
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
}
