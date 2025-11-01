import { Achievement } from "@/models/Achievement";
import { UserAchievement } from "@/models/UserAchievement";
import { UserProgress } from "@/models/UserProgress";
import { Types } from "mongoose";
import {
  AchievementProgress,
  UserStats,
  CreateAchievementDto,
} from "./achievement.types";
import Engagement from "@/models/Engagement";

export class AchievementService {
  // ==================== ACHIEVEMENT MANAGEMENT ====================
  static async createAchievement(data: CreateAchievementDto) {
    const achievement = await Achievement.create(data);
    return achievement;
  }

  static async getAllAchievements(category?: string, isActive: boolean = true) {
    const filter: any = { isActive };
    if (category) {
      filter.category = category;
    }

    return await Achievement.find(filter).sort({ category: 1, rarity: 1 });
  }

  static async getAchievementById(achievementId: string) {
    return await Achievement.findById(achievementId);
  }

  static async updateAchievement(
    achievementId: string,
    updateData: Partial<CreateAchievementDto>
  ) {
    const achievement = await Achievement.findByIdAndUpdate(
      achievementId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!achievement) {
      throw new Error("Achievement bulunamadı");
    }

    return achievement;
  }

  static async deleteAchievement(achievementId: string) {
    const achievement = await Achievement.findByIdAndUpdate(
      achievementId,
      { isActive: false },
      { new: true }
    );

    if (!achievement) {
      throw new Error("Achievement bulunamadı");
    }

    return achievement;
  }

  // ==================== USER ACHIEVEMENTS ====================
  static async checkAndAwardAchievements(userId: string): Promise<any[]> {
    const session = await UserProgress.startSession();
    let awarded: any[] = [];

    try {
      await session.withTransaction(async () => {
        const userProgress = await UserProgress.findOne({
          user: userId,
        }).session(session);
        if (!userProgress) {
          awarded = [];
          return;
        }

        const achievements = await Achievement.find({ isActive: true }).session(
          session
        );
        awarded = [];

        for (const achievement of achievements) {
          const hasAchievement = await UserAchievement.findOne({
            user: userId,
            achievement: achievement._id,
          }).session(session);

          if (!hasAchievement) {
            const isEarned = await this.checkAchievementCriteria(
              userId,
              achievement,
              userProgress
            );

            if (isEarned) {
              // Create user achievement
              await UserAchievement.create(
                [
                  {
                    user: new Types.ObjectId(userId),
                    achievement: achievement._id,
                    earnedAt: new Date(),
                    progress: 100,
                  },
                ],
                { session }
              );

              // Update user progress
              await UserProgress.findOneAndUpdate(
                { user: userId },
                {
                  $addToSet: { achievements: achievement._id },
                  $inc: { totalXP: achievement.rewards.xp || 0 },
                },
                { session }
              );

              awarded.push(achievement);
            }
          }
        }
      });
    } catch (error) {
      console.error("Achievement award transaction error:", error);
      awarded = [];
    } finally {
      await session.endSession();
    }

    return awarded;
  }

  private static async checkAchievementCriteria(
    userId: string,
    achievement: any,
    userProgress: any
  ): Promise<boolean> {
    try {
      switch (achievement.criteria.type) {
        case "quiz_score":
          return await this.checkQuizScore(userId, achievement.criteria);
        case "lesson_complete":
          return (
            userProgress.completedLessons.length >= achievement.criteria.value
          );
        case "streak":
          return userProgress.streak >= achievement.criteria.value;
        case "total_xp":
          return userProgress.totalXP >= achievement.criteria.value;
        case "topic_master":
          return await this.checkTopicMastery(userId, achievement.criteria);
        default:
          return false;
      }
    } catch (error) {
      console.error(
        `Achievement criteria check error for ${achievement.criteria.type}:`,
        error
      );
      return false;
    }
  }

  private static async checkQuizScore(
    userId: string,
    criteria: any
  ): Promise<boolean> {
    try {
      // Stats modelinden quiz sonuçlarını kontrol et

      if (criteria.target) {
        // Belirli bir quiz için kontrol
        const quizEngagements = await Engagement.find({
          userId: new Types.ObjectId(userId),
          entityType: "quiz",
          entityId: new Types.ObjectId(criteria.target),
          "metadata.score": { $gte: criteria.value },
        });

        return quizEngagements.length > 0;
      } else {
        // Herhangi bir quiz için kontrol
        const quizEngagements = await Engagement.find({
          userId: new Types.ObjectId(userId),
          entityType: "quiz",
          "metadata.score": { $gte: criteria.value },
        });

        return quizEngagements.length > 0;
      }
    } catch (error) {
      console.error("Quiz score check error:", error);
      return false;
    }
  }

  private static async checkTopicMastery(
    userId: string,
    criteria: any
  ): Promise<boolean> {
    try {
      const userProgress = await UserProgress.findOne({
        user: userId,
      }).populate({
        path: "completedLessons",
        select: "topic",
      });

      if (!userProgress) return false;

      if (criteria.target) {
        // Belirli bir topic için kontrol
        const topicLessons = userProgress.completedLessons.filter(
          (lesson: any) => lesson.topic === criteria.target
        );
        return topicLessons.length >= criteria.value;
      } else {
        // Herhangi bir topic için kontrol
        return userProgress.completedLessons.length >= criteria.value;
      }
    } catch (error) {
      console.error("Topic mastery check error:", error);
      return false;
    }
  }

  static async getUserAchievements(userId: string) {
    return await UserAchievement.find({ user: userId })
      .populate("achievement")
      .sort({ earnedAt: -1 });
  }

  static async getAchievementProgress(
    userId: string
  ): Promise<AchievementProgress[]> {
    try {
      const achievements = await Achievement.find({ isActive: true });
      const userAchievements = await UserAchievement.find({ user: userId });
      const userProgress = await UserProgress.findOne({ user: userId });

      const progressData = await Promise.all(
        achievements.map(async (achievement) => {
          const earned = userAchievements.find(
            (ua) => ua.achievement.toString() === achievement._id.toString()
          );

          const progressInfo = await this.calculateAchievementProgress(
            achievement,
            userProgress,
            userId
          );

          return {
            achievement: achievement.toObject(),
            earned: !!earned,
            earnedAt: earned?.earnedAt,
            progress: progressInfo.progress,
            currentValue: progressInfo.currentValue,
            targetValue: progressInfo.targetValue,
          };
        })
      );

      return progressData;
    } catch (error) {
      console.error("Get achievement progress error:", error);
      return [];
    }
  }

  private static async calculateAchievementProgress(
    achievement: any,
    userProgress: any,
    userId: string
  ): Promise<{ progress: number; currentValue: number; targetValue: number }> {
    if (!userProgress) {
      return {
        progress: 0,
        currentValue: 0,
        targetValue: achievement.criteria.value,
      };
    }

    let currentValue = 0;

    try {
      switch (achievement.criteria.type) {
        case "lesson_complete":
          currentValue = userProgress.completedLessons.length;
          break;
        case "streak":
          currentValue = userProgress.streak;
          break;
        case "total_xp":
          currentValue = userProgress.totalXP;
          break;
        case "quiz_score":
          currentValue = await this.getUserQuizScore(
            userId,
            achievement.criteria
          );
          break;
        case "topic_master":
          currentValue = await this.getUserTopicProgress(
            userId,
            achievement.criteria
          );
          break;
        default:
          currentValue = 0;
      }

      const progress = Math.min(
        (currentValue / achievement.criteria.value) * 100,
        100
      );

      return {
        progress: Math.round(progress * 100) / 100, // 2 decimal
        currentValue,
        targetValue: achievement.criteria.value,
      };
    } catch (error) {
      console.error("Calculate achievement progress error:", error);
      return {
        progress: 0,
        currentValue: 0,
        targetValue: achievement.criteria.value,
      };
    }
  }

  private static async getUserQuizScore(
    userId: string,
    criteria: any
  ): Promise<number> {
    try {
      const query: any = {
        userId: new Types.ObjectId(userId),
        entityType: "quiz",
        "metadata.score": { $exists: true },
      };

      if (criteria.target) {
        query.entityId = new Types.ObjectId(criteria.target);
      }

      const engagements = await Engagement.find(query);
      if (engagements.length === 0) return 0;

      // En yüksek skoru döndür
      const maxScore = Math.max(
        ...engagements.map((e) => e.metadata.score || 0)
      );
      return maxScore;
    } catch (error) {
      return 0;
    }
  }

  private static async getUserTopicProgress(
    userId: string,
    criteria: any
  ): Promise<number> {
    try {
      const userProgress = await UserProgress.findOne({
        user: userId,
      }).populate({
        path: "completedLessons",
        select: "topic",
      });

      if (!userProgress) return 0;

      if (criteria.target) {
        const topicLessons = userProgress.completedLessons.filter(
          (lesson: any) => lesson.topic === criteria.target
        );
        return topicLessons.length;
      } else {
        return userProgress.completedLessons.length;
      }
    } catch (error) {
      return 0;
    }
  }

  // ==================== USER PROGRESS ====================
  static async getUserProgress(userId: string) {
    let userProgress = await UserProgress.findOne({ user: userId })
      .populate("completedLessons", "title slug topic")
      .populate("completedQuizzes", "title slug")
      .populate("achievements", "name icon description rarity");

    if (!userProgress) {
      userProgress = await UserProgress.create({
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
      userProgress = await UserProgress.findById(userProgress._id)
        .populate("completedLessons", "title slug topic")
        .populate("completedQuizzes", "title slug")
        .populate("achievements", "name icon description rarity");
    }

    // Calculate level based on XP
    userProgress.level = this.calculateLevel(userProgress.totalXP);

    return userProgress;
  }

  static async updateUserProgress(
    userId: string,
    updates: {
      xp?: number;
      completedLesson?: Types.ObjectId;
      completedQuiz?: Types.ObjectId;
      streak?: number;
    }
  ) {
    const session = await UserProgress.startSession();

    try {
      await session.withTransaction(async () => {
        const updateData: any = {
          lastActivityDate: new Date(),
          ...(updates.streak !== undefined && { streak: updates.streak }),
        };

        if (updates.xp) {
          updateData.$inc = { totalXP: updates.xp };
        }

        if (updates.completedLesson) {
          updateData.$addToSet = { completedLessons: updates.completedLesson };
        }

        if (updates.completedQuiz) {
          updateData.$addToSet = { completedQuizzes: updates.completedQuiz };
        }

        await UserProgress.findOneAndUpdate({ user: userId }, updateData, {
          new: true,
          upsert: true,
          session,
        });

        // Auto-update streak if not manually provided
        if (updates.streak === undefined) {
          await this.updateStreak(userId, session);
        }
      });

      // Check for new achievements after progress update
      await this.checkAndAwardAchievements(userId);

      return await this.getUserProgress(userId);
    } finally {
      await session.endSession();
    }
  }

  private static async updateStreak(userId: string, session?: any) {
    const userProgress = await UserProgress.findOne({ user: userId }).session(
      session || null
    );
    if (!userProgress) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActivity = new Date(userProgress.lastActivityDate);
    lastActivity.setHours(0, 0, 0, 0);

    const diffDays = Math.floor(
      (today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)
    );

    let newStreak = userProgress.streak;
    if (diffDays === 1) {
      newStreak += 1; // Consecutive day
    } else if (diffDays > 1) {
      newStreak = 1; // Broken streak
    }
    // diffDays === 0 means same day, no change

    await UserProgress.findOneAndUpdate(
      { user: userId },
      { streak: newStreak },
      { session: session || null }
    );
  }

  static async getUserStats(userId: string): Promise<UserStats> {
    const userProgress = await this.getUserProgress(userId);
    const userAchievements = await UserAchievement.countDocuments({
      user: userId,
    });

    // Calculate rank
    const totalUsers = await UserProgress.countDocuments();
    const usersWithHigherXP = await UserProgress.countDocuments({
      totalXP: { $gt: userProgress.totalXP },
    });
    const rank = usersWithHigherXP + 1;

    return {
      totalXP: userProgress.totalXP,
      level: userProgress.level,
      completedLessons: userProgress.completedLessons.length,
      completedQuizzes: userProgress.completedQuizzes.length,
      achievements: userAchievements,
      streak: userProgress.streak,
      rank,
    };
  }

  static async getLeaderboard(limit: number = 50) {
    const leaderboard = await UserProgress.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$user._id",
          name: {
            $concat: [
              { $ifNull: ["$user.profile.firstName", "User"] },
              " ",
              { $ifNull: ["$user.profile.lastName", ""] },
            ],
          },
          avatar: "$user.profile.avatar",
          totalXP: 1,
          level: 1,
          completedLessons: { $size: "$completedLessons" },
          completedQuizzes: { $size: "$completedQuizzes" },
          achievements: { $size: "$achievements" },
          streak: 1,
        },
      },
      { $sort: { totalXP: -1, level: -1, streak: -1 } },
      { $limit: limit },
    ]);

    return leaderboard;
  }

  static async canUserAttemptQuiz(
    userId: string,
    quizId: string,
    maxAttempts: number
  ): Promise<boolean> {
    const userProgress = await UserProgress.findOne({ user: userId });

    if (!userProgress) return true; // İlk deneme

    const quizAttempts = userProgress.completedQuizzes.filter(
      (id: Types.ObjectId) => id.toString() === quizId
    ).length;

    return quizAttempts < maxAttempts;
  }

  static calculateLevel(xp: number): number {
    const baseXP = 100;
    const level = Math.floor(Math.sqrt(xp / baseXP)) + 1;
    return Math.min(level, 100); // Max level 100
  }
}
