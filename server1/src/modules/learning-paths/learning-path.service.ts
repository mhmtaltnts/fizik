import LearningPath from "@/models/LearningPath";
import Lesson from "@/models/Lesson";
import Quiz from "@/models/Quiz";
import Topic from "@/models/Topic";
import { StatsService } from "../stats/stats.service";
import { AchievementService } from "../achievement/achievement.service";
import { Types } from "mongoose";
import {
  CreateLearningPathDto,
  UpdateLearningPathDto,
  LearningPathFilters,
  LearningPathWithDetails,
  LearningPathProgress,
  LearningPathEnrollment,
  LearningPathRecommendation,
  LearningPathAnalytics,
} from "./types/learning-path.types";

export class LearningPathService {
  // ==================== LEARNING PATH MANAGEMENT ====================
  static async createLearningPath(data: CreateLearningPathDto, userId: string) {
    // Validate steps
    await this.validateSteps(data.steps);

    // Calculate total duration and XP if not provided
    if (!data.totalDuration) {
      data.totalDuration = await this.calculateTotalDuration(data.steps);
    }

    if (!data.totalXP) {
      data.totalXP = await this.calculateTotalXP(data.steps);
    }

    const learningPath = await LearningPath.create({
      ...data,
      createdBy: new Types.ObjectId(userId),
    });

    return await this.getLearningPathById(learningPath._id.toString());
  }

  static async getLearningPathById(
    learningPathId: string
  ): Promise<LearningPathWithDetails | null> {
    const learningPath = await LearningPath.findById(learningPathId).populate(
      "createdBy",
      "profile.firstName profile.lastName profile.avatar"
    );

    if (!learningPath) return null;

    // Populate step resources
    const populatedSteps = await this.populateSteps(learningPath.steps);

    const engagementMetrics = await StatsService.getEngagementMetrics(
      "learning_path",
      learningPathId,
      30
    );

    return {
      ...learningPath.toObject(),
      steps: populatedSteps,
      engagementMetrics,
    };
  }

  static async getLearningPathBySlug(
    slug: string
  ): Promise<LearningPathWithDetails | null> {
    // Note: You might want to add a slug field to the model
    const learningPath = await LearningPath.findOne({
      // This would need a slug field
      isPublished: true,
      isActive: true,
    }).populate(
      "createdBy",
      "profile.firstName profile.lastName profile.avatar"
    );

    if (!learningPath) return null;

    const populatedSteps = await this.populateSteps(learningPath.steps);

    return {
      ...learningPath.toObject(),
      steps: populatedSteps,
    };
  }

  static async getAllLearningPaths(
    filters: LearningPathFilters = {},
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;
    const query: any = {};

    // Apply filters
    if (filters.grade) {
      if (Array.isArray(filters.grade)) {
        query.grade = { $in: filters.grade };
      } else {
        query.grade = filters.grade;
      }
    }

    if (filters.difficulty) {
      if (Array.isArray(filters.difficulty)) {
        query.difficulty = { $in: filters.difficulty };
      } else {
        query.difficulty = filters.difficulty;
      }
    }

    if (filters.isPublished !== undefined) {
      query.isPublished = filters.isPublished;
    }

    if (filters.isActive !== undefined) {
      query.isActive = filters.isActive;
    }

    if (filters.createdBy) {
      query.createdBy = new Types.ObjectId(filters.createdBy);
    }

    // Text search
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const [learningPaths, total] = await Promise.all([
      LearningPath.find(query)
        .populate(
          "createdBy",
          "profile.firstName profile.lastName profile.avatar"
        )
        .sort({ grade: 1, difficulty: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      LearningPath.countDocuments(query),
    ]);

    // Populate steps for each learning path
    const learningPathsWithPopulatedSteps = await Promise.all(
      learningPaths.map(async (path: any) => {
        const populatedSteps = await this.populateSteps(path.steps);
        const engagementMetrics = await StatsService.getEngagementMetrics(
          "learning_path",
          path._id.toString(),
          7
        );

        return {
          ...path,
          steps: populatedSteps,
          engagementMetrics,
        };
      })
    );

    return {
      learningPaths: learningPathsWithPopulatedSteps,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async updateLearningPath(
    learningPathId: string,
    updateData: UpdateLearningPathDto
  ) {
    const learningPath = await LearningPath.findById(learningPathId);
    if (!learningPath) {
      throw new Error("Learning path bulunamadı");
    }

    // Validate steps if they are being updated
    if (updateData.steps) {
      await this.validateSteps(updateData.steps);
    }

    // Recalculate totals if steps are updated
    if (updateData.steps) {
      updateData.totalDuration = await this.calculateTotalDuration(
        updateData.steps
      );
      updateData.totalXP = await this.calculateTotalXP(updateData.steps);
    }

    const updatedLearningPath = await LearningPath.findByIdAndUpdate(
      learningPathId,
      updateData,
      { new: true, runValidators: true }
    ).populate(
      "createdBy",
      "profile.firstName profile.lastName profile.avatar"
    );

    return updatedLearningPath;
  }

  static async deleteLearningPath(learningPathId: string) {
    const learningPath = await LearningPath.findByIdAndUpdate(
      learningPathId,
      { isActive: false },
      { new: true }
    );

    if (!learningPath) {
      throw new Error("Learning path bulunamadı");
    }

    return learningPath;
  }

  static async publishLearningPath(learningPathId: string) {
    const learningPath = await LearningPath.findByIdAndUpdate(
      learningPathId,
      { isPublished: true },
      { new: true }
    ).populate("createdBy", "profile.firstName profile.lastName");

    if (!learningPath) {
      throw new Error("Learning path bulunamadı");
    }

    return learningPath;
  }

  static async unpublishLearningPath(learningPathId: string) {
    const learningPath = await LearningPath.findByIdAndUpdate(
      learningPathId,
      { isPublished: false },
      { new: true }
    ).populate("createdBy", "profile.firstName profile.lastName");

    if (!learningPath) {
      throw new Error("Learning path bulunamadı");
    }

    return learningPath;
  }

  // ==================== LEARNING PATH PROGRESS ====================
  static async enrollUser(
    learningPathId: string,
    userId: string
  ): Promise<LearningPathEnrollment> {
    const learningPath = await LearningPath.findById(learningPathId);
    if (!learningPath) {
      throw new Error("Learning path bulunamadı");
    }

    // Check if user is already enrolled
    const existingEnrollment = await this.getUserProgress(
      learningPathId,
      userId
    );
    if (existingEnrollment) {
      throw new Error("Kullanıcı zaten bu learning path'e kayıtlı");
    }

    // Create initial progress
    const progress: LearningPathProgress = {
      learningPathId,
      userId,
      completedSteps: 0,
      totalSteps: learningPath.steps.length,
      progress: 0,
      completed: false,
      currentStep: 0,
      timeSpent: 0,
      xpEarned: 0,
      startedAt: new Date(),
      lastActivity: new Date(),
    };

    // This would typically be stored in a UserLearningPathProgress model
    // For now, we'll return the progress object

    // Update enrollment stats
    await LearningPath.findByIdAndUpdate(learningPathId, {
      $inc: { "stats.enrolledUsers": 1 },
    });

    return {
      learningPathId,
      userId,
      progress,
      enrolledAt: new Date(),
    };
  }

  static async getUserProgress(
    learningPathId: string,
    userId: string
  ): Promise<LearningPathProgress | null> {
    // This would typically query from a UserLearningPathProgress model
    // For now, return a placeholder progress
    const learningPath = await LearningPath.findById(learningPathId);
    if (!learningPath) return null;

    // Placeholder implementation
    return {
      learningPathId,
      userId,
      completedSteps: 0,
      totalSteps: learningPath.steps.length,
      progress: 0,
      completed: false,
      currentStep: 0,
      timeSpent: 0,
      xpEarned: 0,
      startedAt: new Date(),
      lastActivity: new Date(),
    };
  }

  static async updateProgress(
  learningPathId: string,
  userId: string,
  stepIndex: number,
  completed: boolean,
  timeSpent: number,
  xpEarned: number
): Promise<LearningPathProgress> {
  const progress = await this.getUserProgress(learningPathId, userId);
  if (!progress) {
    throw new Error("Kullanıcı bu learning path'e kayıtlı değil");
  }

  // Update progress
  if (completed) {
    // Eğer bu step daha önce tamamlanmamışsa completedSteps'i artır
    // Burada completedSteps artık bir sayı, bu yüzden sadece artırıyoruz
    // Gerçek uygulamada hangi step'lerin tamamlandığını takip etmek için
    // completedSteps array olmalı veya ayrı bir completedStepIds array'i kullanmalı
    progress.completedSteps += 1;
  }

  progress.timeSpent += timeSpent;
  progress.xpEarned += xpEarned;
  progress.lastActivity = new Date();
  progress.progress = (progress.completedSteps / progress.totalSteps) * 100;

  // Check if learning path is completed
  if (progress.completedSteps === progress.totalSteps && !progress.completed) {
    progress.completed = true;
    progress.completedAt = new Date();

    // Update completion stats
    await LearningPath.findByIdAndUpdate(learningPathId, {
      $inc: { "stats.completedUsers": 1 },
    });

    // Award achievement
    await AchievementService.checkAndAwardAchievements(userId);
  }

  return progress;
}

  static async getUserLearningPaths(
    userId: string,
    page: number = 1,
    limit: number = 10
  ) {
    // This would typically query from enrollments
    // For now, return all published learning paths with user progress
    const result = await this.getAllLearningPaths(
      { isPublished: true },
      page,
      limit
    );

    // Add user progress to each learning path
    const learningPathsWithProgress = await Promise.all(
      result.learningPaths.map(async (path: any) => {
        const userProgress = await this.getUserProgress(
          path._id.toString(),
          userId
        );
        return {
          ...path,
          userProgress,
        };
      })
    );

    return {
      learningPaths: learningPathsWithProgress,
      pagination: result.pagination,
    };
  }

  // ==================== RECOMMENDATIONS ====================
  static async getRecommendedLearningPaths(
    userId: string,
    limit: number = 5
  ): Promise<LearningPathRecommendation[]> {
    const userProgress = await AchievementService.getUserProgress(userId);

    // Get all published learning paths
    const { learningPaths } = await this.getAllLearningPaths(
      { isPublished: true },
      1,
      50
    );

    // Calculate match score for each learning path
    const recommendations = await Promise.all(
      learningPaths.map(async (path: any) => {
        const matchScore = await this.calculateMatchScore(path, userProgress);
        const reasons = this.generateRecommendationReasons(
          path,
          userProgress,
          matchScore
        );

        return {
          learningPath: path,
          matchScore: Math.round(matchScore * 100) / 100,
          reasons,
        };
      })
    );

    // Sort by match score and return top recommendations
    return recommendations
      .filter((rec) => rec.matchScore > 0.3) // Only return relevant recommendations
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);
  }

  // ==================== ANALYTICS ====================
  static async getLearningPathAnalytics(
    learningPathId: string
  ): Promise<LearningPathAnalytics> {
    const learningPath = await LearningPath.findById(learningPathId);
    if (!learningPath) {
      throw new Error("Learning path bulunamadı");
    }

    // This would typically query from enrollment and progress data
    // Placeholder implementation
    return {
      totalEnrollments: learningPath.stats.enrolledUsers,
      activeEnrollments: Math.round(learningPath.stats.enrolledUsers * 0.7),
      completionRate: learningPath.completionRate,
      averageCompletionTime: learningPath.totalDuration * 0.8,
      stepCompletionRates: learningPath.steps.map((step, index) => ({
        stepIndex: index,
        stepType: step.type,
        completionRate: 75 - index * 5, // Placeholder
        averageTimeSpent: step.estimatedDuration || 30,
      })),
      userSatisfaction: learningPath.stats.averageRating,
      popularSteps: learningPath.steps.map((step, index) => ({
        stepIndex: index,
        stepType: step.type,
        engagementScore: 85 - index * 3, // Placeholder
      })),
    };
  }

  // ==================== PRIVATE METHODS ====================
  private static async validateSteps(steps: any[]) {
    if (!steps || steps.length === 0) {
      throw new Error("En az bir step gereklidir");
    }

    // Check for duplicate orders
    const orders = steps.map((step) => step.order);
    const uniqueOrders = new Set(orders);
    if (orders.length !== uniqueOrders.size) {
      throw new Error("Step order'ları benzersiz olmalıdır");
    }

    // Validate each step
    for (const step of steps) {
      if (!step.type || !step.resourceId || step.order === undefined) {
        throw new Error("Her step için type, resourceId ve order zorunludur");
      }

      // Verify resource exists
      let resource;
      switch (step.type) {
        case "lesson":
          resource = await Lesson.findById(step.resourceId);
          break;
        case "quiz":
          resource = await Quiz.findById(step.resourceId);
          break;
        case "topic":
          resource = await Topic.findById(step.resourceId);
          break;
        default:
          throw new Error(`Geçersiz step type: ${step.type}`);
      }

      if (!resource) {
        throw new Error(`${step.type} resource bulunamadı: ${step.resourceId}`);
      }
    }
  }

  private static async populateSteps(steps: any[]) {
    return await Promise.all(
      steps.map(async (step) => {
        let resource;
        switch (step.type) {
          case "lesson":
            resource = await Lesson.findById(step.resourceId).select(
              "title slug description difficulty estimatedDuration xpReward"
            );
            break;
          case "quiz":
            resource = await Quiz.findById(step.resourceId).select(
              "title description difficulty stats xpReward"
            );
            break;
          case "topic":
            resource = await Topic.findById(step.resourceId).select(
              "title slug description difficulty estimatedDuration"
            );
            break;
        }

        return {
          ...step,
          resource: resource ? resource.toObject() : null,
        };
      })
    );
  }

  private static async calculateTotalDuration(steps: any[]): Promise<number> {
    let totalDuration = 0;

    for (const step of steps) {
      if (step.estimatedDuration) {
        totalDuration += step.estimatedDuration;
      } else {
        // Get duration from resource
        let resource;
        switch (step.type) {
          case "lesson":
            resource = await Lesson.findById(step.resourceId).select(
              "estimatedDuration"
            );
            if (resource) totalDuration += resource.estimatedDuration || 30;
            break;
          case "topic":
            resource = await Topic.findById(step.resourceId).select(
              "estimatedDuration"
            );
            if (resource) totalDuration += resource.estimatedDuration || 45;
            break;
          case "quiz":
            totalDuration += 15; // Default quiz duration
            break;
        }
      }
    }

    return totalDuration;
  }

  private static async calculateTotalXP(steps: any[]): Promise<number> {
    let totalXP = 0;

    for (const step of steps) {
      if (step.type === "lesson" || step.type === "quiz") {
        const resource = await (step.type === "lesson" ? Lesson : Quiz)
          .findById(step.resourceId)
          .select("xpReward");

        if (resource) {
          totalXP += (resource as any).xpReward || 0;
        }
      }
    }

    return totalXP;
  }

  private static async calculateMatchScore(
    learningPath: any,
    userProgress: any
  ): Promise<number> {
    let score = 0;

    // Grade match
    if (userProgress.level >= learningPath.grade) {
      score += 0.3;
    }

    // Difficulty match
    const userLevel = userProgress.level || 1;
    const pathDifficulty = learningPath.difficulty;

    if (
      (userLevel <= 3 && pathDifficulty === "beginner") ||
      (userLevel > 3 && userLevel <= 6 && pathDifficulty === "intermediate") ||
      (userLevel > 6 && pathDifficulty === "advanced")
    ) {
      score += 0.4;
    }

    // Content type preference (placeholder)
    score += 0.2;

    // Popularity factor
    const popularity = learningPath.stats.enrolledUsers > 100 ? 0.1 : 0;
    score += popularity;

    return Math.min(score, 1);
  }

  private static generateRecommendationReasons(
    learningPath: any,
    userProgress: any,
    matchScore: number
  ): string[] {
    const reasons: string[] = [];

    if (matchScore > 0.7) {
      reasons.push("Seviyenize ve ilgi alanlarınıza mükemmel uyum");
    } else if (matchScore > 0.5) {
      reasons.push("Mevcut bilgilerinizi geliştirmek için uygun");
    } else {
      reasons.push("Yeni beceriler öğrenmek için harika bir fırsat");
    }

    if (learningPath.stats.enrolledUsers > 100) {
      reasons.push("Yüzlerce öğrenci tarafından takip ediliyor");
    }

    if (learningPath.completionRate > 80) {
      reasons.push("Yüksek tamamlama oranı");
    }

    return reasons;
  }

  // ==================== UTILITY METHODS ====================
  static async searchLearningPaths(query: string, limit: number = 10) {
    const learningPaths = await LearningPath.find(
      {
        $text: { $search: query },
        isPublished: true,
        isActive: true,
      },
      { score: { $meta: "textScore" } }
    )
      .populate("createdBy", "profile.firstName profile.lastName")
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .select(
        "title description grade difficulty thumbnail stats totalDuration"
      )
      .lean();

    return learningPaths;
  }

  static async getPopularLearningPaths(limit: number = 10) {
    const learningPaths = await LearningPath.find({
      isPublished: true,
      isActive: true,
    })
      .sort({ "stats.enrolledUsers": -1, "stats.completedUsers": -1 })
      .limit(limit)
      .populate("createdBy", "profile.firstName profile.lastName")
      .select(
        "title description grade difficulty thumbnail stats totalDuration totalXP"
      );

    return learningPaths;
  }

  static async getLearningPathsByGrade(
    grade: number,
    onlyPublished: boolean = true
  ) {
    const filter: any = { grade };
    if (onlyPublished) {
      filter.isPublished = true;
      filter.isActive = true;
    }

    const learningPaths = await LearningPath.find(filter)
      .populate("createdBy", "profile.firstName profile.lastName")
      .sort({ difficulty: 1, createdAt: -1 })
      .select(
        "title description difficulty thumbnail stats totalDuration totalXP"
      );

    return learningPaths;
  }
}
