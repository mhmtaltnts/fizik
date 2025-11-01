// services/userProgress.service.ts
import { UserProgress } from "@/models/UserProgress";
import { User } from "@/models/User";
import { Lesson } from "@/models/Lesson";
import { Quiz } from "@/models/Quiz";
import { Achievement } from "@/models/Achievement";
import {
  UserProgressData,
  UpdateProgressParams,
  LeaderboardEntry,
  ProgressStats,
} from "@/types/userProgress.types";
import { Types } from "mongoose";

export class UserProgressService {
  private static readonly XP_PER_LEVEL = 1000;
  private static readonly LEVEL_MULTIPLIER = 1.2;

  // ==================== PROGRESS MANAGEMENT ====================
  static async getOrCreateUserProgress(userId: string) {
    let progress = await UserProgress.findOne({
      user: new Types.ObjectId(userId),
    })
      .populate("user", "profile.firstName profile.lastName profile.avatar")
      .populate("completedLessons", "title slug")
      .populate("completedQuizzes", "title slug")
      .populate("achievements", "name icon description");

    if (!progress) {
      progress = await UserProgress.create({
        user: new Types.ObjectId(userId),
        totalXP: 0,
        level: 1,
        completedLessons: [],
        completedQuizzes: [],
        achievements: [],
        streak: 0,
        lastActivityDate: new Date(),
      });

      // Populate after creation
      progress = await UserProgress.findById(progress._id)
        .populate("user", "profile.firstName profile.lastName profile.avatar")
        .populate("completedLessons", "title slug")
        .populate("completedQuizzes", "title slug")
        .populate("achievements", "name icon description");
    }

    return this.formatProgressResponse(progress);
  }

  static async updateUserProgress(
    userId: string,
    params: UpdateProgressParams
  ) {
    const session = await UserProgress.startSession();

    try {
      await session.withTransaction(async () => {
        const progress = await UserProgress.findOne({
          user: new Types.ObjectId(userId),
        });
        if (!progress) throw new Error("User progress not found");

        // Update streak
        await this.updateStreak(progress);

        // Update XP and level
        if (params.xpEarned) {
          progress.totalXP += params.xpEarned;
          progress.level = this.calculateLevel(progress.totalXP);
        }

        // Update completed items
        if (params.entityId && params.action === "lesson_complete") {
          const lessonId = new Types.ObjectId(params.entityId);
          if (!progress.completedLessons.includes(lessonId)) {
            progress.completedLessons.push(lessonId);
          }
        }

        if (params.entityId && params.action === "quiz_complete") {
          const quizId = new Types.ObjectId(params.entityId);
          if (!progress.completedQuizzes.includes(quizId)) {
            progress.completedQuizzes.push(quizId);
          }
        }

        // Check for new achievements
        await this.checkAchievements(progress);

        progress.lastActivityDate = new Date();
        await progress.save({ session });
      });
    } finally {
      await session.endSession();
    }

    return await this.getOrCreateUserProgress(userId);
  }

  // ==================== STREAK MANAGEMENT ====================
  private static async updateStreak(progress: any) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActivity = new Date(progress.lastActivityDate);
    lastActivity.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - lastActivity.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Consecutive day
      progress.streak += 1;
    } else if (diffDays > 1) {
      // Broken streak
      progress.streak = 1;
    }
    // diffDays === 0 means same day, no change
  }

  // ==================== ACHIEVEMENTS ====================
  private static async checkAchievements(progress: any) {
    const achievements = await Achievement.find({});
    const unlockedAchievements: Types.ObjectId[] = [];

    for (const achievement of achievements) {
      if (await this.isAchievementUnlocked(achievement, progress)) {
        if (!progress.achievements.includes(achievement._id)) {
          unlockedAchievements.push(achievement._id);
        }
      }
    }

    if (unlockedAchievements.length > 0) {
      progress.achievements.push(...unlockedAchievements);

      // Add bonus XP for achievements
      const bonusXP = unlockedAchievements.length * 50;
      progress.totalXP += bonusXP;
      progress.level = this.calculateLevel(progress.totalXP);
    }
  }

  private static async isAchievementUnlocked(
    achievement: any,
    progress: any
  ): Promise<boolean> {
    const conditions: { [key: string]: () => boolean } = {
      first_lesson: () => progress.completedLessons.length >= 1,
      quiz_master: () => progress.completedQuizzes.length >= 10,
      streak_7: () => progress.streak >= 7,
      streak_30: () => progress.streak >= 30,
      level_10: () => progress.level >= 10,
      perfect_quiz: () => true, // This would need additional data
      completionist: () =>
        progress.completedLessons.length >= 50 &&
        progress.completedQuizzes.length >= 20,
    };

    return conditions[achievement.code]
      ? conditions[achievement.code]()
      : false;
  }

  // ==================== LEADERBOARD ====================
  static async getLeaderboard(limit: number = 50): Promise<LeaderboardEntry[]> {
    const leaderboard = await UserProgress.find()
      .populate("user", "profile.firstName profile.lastName profile.avatar")
      .sort({ totalXP: -1, level: -1, streak: -1 })
      .limit(limit);

    return leaderboard.map((progress, index) => ({
      rank: index + 1,
      user: {
        _id: progress.user._id.toString(),
        firstName: progress.user.profile?.firstName || "User",
        lastName: progress.user.profile?.lastName || "",
        avatar: progress.user.profile?.avatar,
      },
      totalXP: progress.totalXP,
      level: progress.level,
      streak: progress.streak,
      completedLessons: progress.completedLessons.length,
      completedQuizzes: progress.completedQuizzes.length,
    }));
  }

  // ==================== STATISTICS ====================
  static async getUserStats(userId: string): Promise<ProgressStats> {
    const progress = await UserProgress.findOne({
      user: new Types.ObjectId(userId),
    })
      .populate("completedLessons")
      .populate("completedQuizzes");

    if (!progress) {
      throw new Error("User progress not found");
    }

    // This would integrate with your existing stats service
    const weeklyProgress = await this.getWeeklyProgress(userId);

    return {
      totalStudyTime: 0, // Would come from your DailyActivity model
      averageScore: 0, // Would come from quiz attempts
      completionRate: this.calculateCompletionRate(progress),
      favoriteTopics: await this.getFavoriteTopics(userId),
      weeklyProgress,
    };
  }

  // ==================== UTILITY METHODS ====================
  private static calculateLevel(totalXP: number): number {
    let level = 1;
    let xpNeeded = this.XP_PER_LEVEL;

    while (totalXP >= xpNeeded) {
      level++;
      totalXP -= xpNeeded;
      xpNeeded = Math.floor(xpNeeded * this.LEVEL_MULTIPLIER);
    }

    return level;
  }

  private static calculateXPForNextLevel(currentLevel: number): number {
    return Math.floor(
      this.XP_PER_LEVEL * Math.pow(this.LEVEL_MULTIPLIER, currentLevel - 1)
    );
  }

  private static formatProgressResponse(progress: any) {
    const nextLevelXP = this.calculateXPForNextLevel(progress.level);
    const currentLevelXP = this.calculateXPForNextLevel(progress.level - 1);
    const xpInCurrentLevel = progress.totalXP - currentLevelXP;
    const progressToNextLevel =
      (xpInCurrentLevel / (nextLevelXP - currentLevelXP)) * 100;

    return {
      _id: progress._id.toString(),
      user: {
        _id: progress.user._id.toString(),
        firstName: progress.user.profile?.firstName,
        lastName: progress.user.profile?.lastName,
        avatar: progress.user.profile?.avatar,
      },
      totalXP: progress.totalXP,
      level: progress.level,
      completedLessons: progress.completedLessons.map((lesson: any) => ({
        _id: lesson._id.toString(),
        title: lesson.title,
        slug: lesson.slug,
      })),
      completedQuizzes: progress.completedQuizzes.map((quiz: any) => ({
        _id: quiz._id.toString(),
        title: quiz.title,
        slug: quiz.slug,
      })),
      achievements: progress.achievements.map((achievement: any) => ({
        _id: achievement._id.toString(),
        name: achievement.name,
        icon: achievement.icon,
        description: achievement.description,
      })),
      streak: progress.streak,
      lastActivityDate: progress.lastActivityDate,
      nextLevelXP,
      progressToNextLevel: Math.min(100, Math.max(0, progressToNextLevel)),
    };
  }

  private static calculateCompletionRate(progress: any): number {
    // This would need total available lessons/quizzes from your system
    const totalAvailable = 100; // Example value
    const totalCompleted =
      progress.completedLessons.length + progress.completedQuizzes.length;
    return totalAvailable > 0 ? (totalCompleted / totalAvailable) * 100 : 0;
  }

  private static async getWeeklyProgress(userId: string): Promise<any[]> {
    // This would integrate with your DailyActivity model
    // Returning mock data for example
    return [
      { date: "2024-01-01", xpEarned: 150, lessonsCompleted: 3 },
      { date: "2024-01-02", xpEarned: 200, lessonsCompleted: 4 },
      // ... more data
    ];
  }

  private static async getFavoriteTopics(userId: string): Promise<string[]> {
    // This would analyze user's completed content to find favorite topics
    return ["JavaScript", "TypeScript", "Node.js"];
  }
}
