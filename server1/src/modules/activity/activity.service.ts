import { LearningPatterns, UserProgressData } from "../stats/stats.types";
import DailyActivity from "@/models/DailyActivity";
import Engagement from "@/models/Engagement";
import ViewLog from "@/models/ViewLog";
import { Types } from "mongoose";

export class ActivityService {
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

  static async getUserProgress(userId: string): Promise<UserProgressData> {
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

  static async getUserLearningPatterns(
    userId: string
  ): Promise<LearningPatterns> {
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

  static async getDailyActivity(userId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await DailyActivity.findOne({
      userId: new Types.ObjectId(userId),
      date: { $gte: startOfDay, $lte: endOfDay },
    }).populate("activities.resourceId", "title slug");
  }

  static async getWeeklySummary(userId: string, week?: string) {
    const startOfWeek = new Date();
    const endOfWeek = new Date();
    
    // Haftanın başlangıç ve bitişini hesapla
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    endOfWeek.setDate(endOfWeek.getDate() + (6 - endOfWeek.getDay()));
    
    startOfWeek.setHours(0, 0, 0, 0);
    endOfWeek.setHours(23, 59, 59, 999);

    const weeklyActivities = await DailyActivity.find({
      userId: new Types.ObjectId(userId),
      date: { $gte: startOfWeek, $lte: endOfWeek },
    });

    const summary = {
      totalStudyTime: weeklyActivities.reduce((sum, day) => sum + day.summary.totalStudyTime, 0),
      lessonsCompleted: weeklyActivities.reduce((sum, day) => sum + day.summary.lessonsCompleted, 0),
      quizzesCompleted: weeklyActivities.reduce((sum, day) => sum + day.summary.quizzesCompleted, 0),
      totalXP: weeklyActivities.reduce((sum, day) => sum + day.summary.totalXP, 0),
      activeDays: weeklyActivities.length,
      averageDailyStudyTime: weeklyActivities.length > 0 
        ? Math.round(weeklyActivities.reduce((sum, day) => sum + day.summary.totalStudyTime, 0) / weeklyActivities.length)
        : 0,
    };

    return summary;
  }

  static async getMonthlyReport(userId: string, year: number, month: number) {
    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    const monthlyActivities = await DailyActivity.find({
      userId: new Types.ObjectId(userId),
      date: { $gte: startOfMonth, $lte: endOfMonth },
    });

    const dailyProgress = await DailyActivity.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(userId),
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          studyTime: { $sum: "$summary.totalStudyTime" },
          xpEarned: { $sum: "$summary.totalXP" },
          lessonsCompleted: { $sum: "$summary.lessonsCompleted" },
          quizzesCompleted: { $sum: "$summary.quizzesCompleted" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return {
      summary: {
        totalStudyTime: monthlyActivities.reduce((sum, day) => sum + day.summary.totalStudyTime, 0),
        lessonsCompleted: monthlyActivities.reduce((sum, day) => sum + day.summary.lessonsCompleted, 0),
        quizzesCompleted: monthlyActivities.reduce((sum, day) => sum + day.summary.quizzesCompleted, 0),
        totalXP: monthlyActivities.reduce((sum, day) => sum + day.summary.totalXP, 0),
        activeDays: monthlyActivities.length,
        consistency: Math.round((monthlyActivities.length / (endOfMonth.getDate() - startOfMonth.getDate() + 1)) * 100),
      },
      dailyProgress,
    };
  }

  static async getLeaderboard(type: "daily" | "weekly" | "monthly" | "all" = "weekly", limit: number = 20) {
    let dateFilter = {};
    const now = new Date();

    switch (type) {
      case "daily":
        dateFilter = { date: { $gte: new Date(now.setHours(0, 0, 0, 0)) } };
        break;
      case "weekly":
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        dateFilter = { date: { $gte: startOfWeek } };
        break;
      case "monthly":
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        dateFilter = { date: { $gte: startOfMonth } };
        break;
      // "all" için filtre yok
    }

    const leaderboard = await DailyActivity.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$userId",
          totalStudyTime: { $sum: "$summary.totalStudyTime" },
          totalXP: { $sum: "$summary.totalXP" },
          lessonsCompleted: { $sum: "$summary.lessonsCompleted" },
          quizzesCompleted: { $sum: "$summary.quizzesCompleted" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$user.profile.firstName",
          avatar: "$user.profile.avatar",
          totalStudyTime: 1,
          totalXP: 1,
          lessonsCompleted: 1,
          quizzesCompleted: 1,
          score: { $add: ["$totalXP", { $multiply: ["$totalStudyTime", 2] }] },
        },
      },
      { $sort: { score: -1 } },
      { $limit: limit },
    ]);

    return leaderboard;
  }

  static async getUserAchievements(userId: string) {
    // Achievement servisini kullanabiliriz
    // Şimdilik placeholder
    return [];
  }

  static async getStudyAnalytics(userId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const activities = await DailyActivity.find({
      userId: new Types.ObjectId(userId),
      date: { $gte: startDate },
    });

    const timeOfDayStats = {
      morning: 0, // 06:00-12:00
      afternoon: 0, // 12:00-18:00
      evening: 0, // 18:00-24:00
      night: 0, // 00:00-06:00
    };

    const subjectStats = {
      mathematics: 0,
      physics: 0,
      chemistry: 0,
      biology: 0,
      other: 0,
    };

    return {
      totalDays: activities.length,
      averageStudyTime: activities.length > 0 
        ? Math.round(activities.reduce((sum, day) => sum + day.summary.totalStudyTime, 0) / activities.length)
        : 0,
      bestDay: activities.length > 0 
        ? activities.reduce((max, day) => day.summary.totalStudyTime > max.summary.totalStudyTime ? day : max)
        : null,
      timeOfDayStats,
      subjectStats,
      consistency: Math.round((activities.length / days) * 100),
    };
  }
}
