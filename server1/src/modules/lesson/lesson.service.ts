import Lesson from "@/models/Lesson";
import Topic from "@/models/Topic";
import { StatsService } from "../stats/stats.service";
import { AchievementService } from "../achievement/achievement.service";
import { Types } from "mongoose";
import {
  CreateLessonDto,
  UpdateLessonDto,
  LessonFilters,
  LessonWithDetails,
  LessonStats,
  ILesson,
  LessonProgress,
} from "./types/lesson.types";

export class LessonService {
  // ==================== LESSON MANAGEMENT ====================
  static async createLesson(data: CreateLessonDto, userId: string) {
    // Generate slug from title
    const slug = this.generateSlug(data.title);

    // Check if slug already exists
    const existingLesson = await Lesson.findOne({ slug });
    if (existingLesson) {
      throw new Error("Bu başlıkta bir ders zaten mevcut");
    }

    // Verify topic exists
    const topic = await Topic.findById(data.topic);
    if (!topic) {
      throw new Error("Konu bulunamadı");
    }

    const lesson = await Lesson.create({
      ...data,
      slug,
      createdBy: new Types.ObjectId(userId),
      lastUpdatedBy: new Types.ObjectId(userId),
    });

    // Create initial stats for the lesson
    await StatsService.getStats("lesson", lesson._id.toString());

    return await this.getLessonById(lesson._id.toString());
  }

  static async getLessonById(lessonId: string): Promise<LessonWithDetails | null> {
    const lesson = await Lesson.findById(lessonId)
      .populate("topic", "title slug grade unit")
      .populate("createdBy", "profile.firstName profile.lastName")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName");

    if (!lesson) return null;

    // Get detailed stats
    const stats = await this.getLessonStats(lessonId);
    const ratingAnalytics = await StatsService.getRatingAnalytics("lesson", lessonId);

    return {
      ...lesson.toObject(),
      stats: {
        ...stats,
        ratingAnalytics
      },
    };
  }

  static async getLessonBySlug(slug: string): Promise<LessonWithDetails | null> {
    const lesson = await Lesson.findOne({
      slug,
      isPublished: true,
      isActive: true,
    })
      .populate("topic", "title slug grade unit")
      .populate("createdBy", "profile.firstName profile.lastName")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName");

    if (!lesson) return null;

    const stats = await this.getLessonStats(lesson._id.toString());
    const ratingAnalytics = await StatsService.getRatingAnalytics("lesson", lesson._id.toString());

    return {
      ...lesson.toObject(),
      stats: {
        ...stats,
        ratingAnalytics
      },
    };
  }

  static async getAllLessons(
    filters: LessonFilters = {},
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;
    const query: any = {};

    // Apply filters
    if (filters.topic) {
      if (Array.isArray(filters.topic)) {
        query.topic = { $in: filters.topic.map(id => new Types.ObjectId(id)) };
      } else {
        query.topic = new Types.ObjectId(filters.topic);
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

    // Content type filters
    if (filters.hasMedia) {
      query["$or"] = [
        { "content.media.images.0": { $exists: true } },
        { "content.media.videos.0": { $exists: true } },
        { "content.media.animations.0": { $exists: true } },
        { "content.media.simulations.0": { $exists: true } },
      ];
    }

    if (filters.hasFormulas) {
      query["content.formulas.0"] = { $exists: true };
    }

    if (filters.hasExamples) {
      query["content.examples.0"] = { $exists: true };
    }

    // Text search
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const [lessons, total] = await Promise.all([
      Lesson.find(query)
        .populate("topic", "title slug grade unit")
        .sort({ order: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Lesson.countDocuments(query),
    ]);

    // Get enhanced stats for each lesson
    const lessonsWithStats = await Promise.all(
      lessons.map(async (lesson: any) => {
        const stats = await this.getLessonStats(lesson._id.toString());
        const engagementMetrics = await StatsService.getEngagementMetrics(
          "lesson", 
          lesson._id.toString(), 
          7
        );

        return {
          ...lesson,
          stats,
          engagementMetrics,
        };
      })
    );

    return {
      lessons: lessonsWithStats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async updateLesson(lessonId: string, updateData: UpdateLessonDto) {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      throw new Error("Ders bulunamadı");
    }

    // If title is updated, generate new slug
    if (updateData.title && updateData.title !== lesson.title) {
      updateData.slug = this.generateSlug(updateData.title);
    }

    // If topic is updated, verify it exists
    if (updateData.topic) {
      const topic = await Topic.findById(updateData.topic);
      if (!topic) {
        throw new Error("Konu bulunamadı");
      }
    }

    const updatedLesson = await Lesson.findByIdAndUpdate(
      lessonId,
      {
        ...updateData,
        lastUpdatedBy: new Types.ObjectId(updateData.lastUpdatedBy),
      },
      { new: true, runValidators: true }
    )
      .populate("topic", "title slug grade unit")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName");

    return updatedLesson;
  }

  static async deleteLesson(lessonId: string) {
    const lesson = await Lesson.findByIdAndUpdate(
      lessonId,
      { isActive: false },
      { new: true }
    );

    if (!lesson) {
      throw new Error("Ders bulunamadı");
    }

    return lesson;
  }

  static async publishLesson(lessonId: string, userId: string) {
    const lesson = await Lesson.findByIdAndUpdate(
      lessonId,
      {
        isPublished: true,
        lastUpdatedBy: new Types.ObjectId(userId),
      },
      { new: true }
    )
      .populate("topic", "title slug");

    if (!lesson) {
      throw new Error("Ders bulunamadı");
    }

    return lesson;
  }

  static async unpublishLesson(lessonId: string, userId: string) {
    const lesson = await Lesson.findByIdAndUpdate(
      lessonId,
      {
        isPublished: false,
        lastUpdatedBy: new Types.ObjectId(userId),
      },
      { new: true }
    )
      .populate("topic", "title slug");

    if (!lesson) {
      throw new Error("Ders bulunamadı");
    }

    return lesson;
  }

  // ==================== LESSON STATS & ANALYTICS ====================
  static async getLessonStats(lessonId: string): Promise<LessonStats> {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      throw new Error("Ders bulunamadı");
    }

    const stats = await StatsService.getStats("lesson", lessonId);
    const engagementMetrics = await StatsService.getEngagementMetrics("lesson", lessonId, 30);

    const completionRate = lesson.stats.viewCount > 0 
      ? (lesson.stats.completionCount / lesson.stats.viewCount) * 100 
      : 0;

    return {
      viewCount: lesson.stats.viewCount,
      completionCount: lesson.stats.completionCount,
      averageRating: lesson.stats.averageRating,
      averageCompletionTime: lesson.stats.averageCompletionTime,
      completionRate: Math.round(completionRate * 100) / 100,
      engagementMetrics,
      popularityScore: stats?.popularityScore || 0,
    };
  }

  static async recordLessonView(lessonId: string, req: any) {
    await StatsService.trackView({
      entityType: "lesson",
      entityId: lessonId,
      req,
    });

    await Lesson.findByIdAndUpdate(
      lessonId,
      { $inc: { "stats.viewCount": 1 } },
      { new: true }
    );
  }

  static async recordLessonCompletion(lessonId: string, req: any, completionTime: number) {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) return;

    // Track completion in stats service
    await StatsService.trackCompletion({
      entityType: "lesson",
      entityId: lessonId,
      req,
      timeSpent: completionTime,
    });

    // Update lesson stats
    const newCompletionCount = lesson.stats.completionCount + 1;
    const newAverageCompletionTime = 
      (lesson.stats.averageCompletionTime * lesson.stats.completionCount + completionTime) / 
      newCompletionCount;

    await Lesson.findByIdAndUpdate(
      lessonId,
      {
        $inc: { "stats.completionCount": 1 },
        $set: { 
          "stats.averageCompletionTime": Math.round(newAverageCompletionTime) 
        },
      },
      { new: true }
    );

    // Award XP and check achievements
    const userId = req.user?.id;
    if (userId) {
      const xpEarned = lesson.xpReward;
      await AchievementService.updateUserProgress(userId, {
        xp: xpEarned,
        completedLesson: new Types.ObjectId(lessonId),
      });

      // Check for new achievements
      await AchievementService.checkAndAwardAchievements(userId);
    }
  }

  // ==================== LESSON PROGRESS ====================
  static async getLessonProgress(lessonId: string, userId: string): Promise<LessonProgress> {
    // Get user progress from AchievementService
    const userProgress = await AchievementService.getUserProgress(userId);
    
    const isCompleted = userProgress.completedLessons.some(
      (lesson: any) => lesson._id.toString() === lessonId
    );

    // Get time spent from engagement data
    const engagement = await this.getUserLessonEngagement(lessonId, userId);

    return {
      completed: isCompleted,
      progress: isCompleted ? 100 : engagement.progress,
      timeSpent: engagement.timeSpent,
      lastActivity: engagement.lastActivity,
      currentStep: engagement.currentStep,
      totalSteps: await this.calculateTotalSteps(lessonId),
    };
  }

  static async updateLessonProgress(
    lessonId: string, 
    userId: string, 
    progressData: Partial<LessonProgress>
  ) {
    // Update progress in the database (UserProgress model)
    const updatePayload: any = {};
    
    if (progressData.completed) {
      updatePayload.completedLesson = new Types.ObjectId(lessonId);
    }

    if (progressData.timeSpent) {
      // Store time spent in engagement or user progress
      await this.recordTimeSpent(lessonId, userId, progressData.timeSpent);
    }

    // Update user progress
    await AchievementService.updateUserProgress(userId, updatePayload);

    return {
      ...progressData,
      lessonId,
      userId,
      updatedAt: new Date(),
    };
  }

  private static async getUserLessonEngagement(lessonId: string, userId: string) {
    // This would typically query Engagement model
    // Simplified implementation
    return {
      progress: 0,
      timeSpent: 0,
      lastActivity: new Date(),
      currentStep: 1,
    };
  }

  private static async calculateTotalSteps(lessonId: string): Promise<number> {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) return 1;

    let steps = 1; // Minimum 1 step for main content
    
    // Count content sections
    if (lesson.content.theory?.mainContent) steps++;
    if (lesson.content.examples?.length) steps += lesson.content.examples.length;
    if (lesson.content.media?.videos?.length) steps += lesson.content.media.videos.length;
    if (lesson.content.formulas?.length) steps += lesson.content.formulas.length;

    return Math.max(1, steps);
  }

  private static async recordTimeSpent(lessonId: string, userId: string, timeSpent: number) {
    // Record time spent in Engagement model
    // This is a simplified implementation
  }

  // ==================== TOPIC-BASED OPERATIONS ====================
  static async getLessonsByTopic(topicId: string, onlyPublished: boolean = true) {
    const filter: any = { topic: new Types.ObjectId(topicId) };
    if (onlyPublished) {
      filter.isPublished = true;
      filter.isActive = true;
    }

    const lessons = await Lesson.find(filter)
      .sort({ order: 1 })
      .populate("topic", "title slug")
      .select("title slug description order difficulty estimatedDuration xpReward stats");

    // Enhance with engagement metrics
    const lessonsWithEngagement = await Promise.all(
      lessons.map(async (lesson) => {
        const engagementMetrics = await StatsService.getEngagementMetrics(
          "lesson",
          lesson._id.toString(),
          7
        );

        return {
          ...lesson.toObject(),
          engagementMetrics,
        };
      })
    );

    return lessonsWithEngagement;
  }

  static async getNextLesson(lessonId: string) {
    const currentLesson = await Lesson.findById(lessonId);
    if (!currentLesson) return null;

    const nextLesson = await Lesson.findOne({
      topic: currentLesson.topic,
      order: { $gt: currentLesson.order },
      isPublished: true,
      isActive: true,
    })
      .sort({ order: 1 })
      .select("title slug order");

    return nextLesson;
  }

  static async getPreviousLesson(lessonId: string) {
    const currentLesson = await Lesson.findById(lessonId);
    if (!currentLesson) return null;

    const previousLesson = await Lesson.findOne({
      topic: currentLesson.topic,
      order: { $lt: currentLesson.order },
      isPublished: true,
      isActive: true,
    })
      .sort({ order: -1 })
      .select("title slug order");

    return previousLesson;
  }

  // ==================== ANALYTICS & REPORTING ====================
  static async getLessonAnalytics(lessonId: string, days: number = 30) {
    const [timeSeriesData, engagementMetrics, ratingAnalytics] = await Promise.all([
      StatsService.getTimeSeriesData("lesson", lessonId, days),
      StatsService.getEngagementMetrics("lesson", lessonId, days),
      StatsService.getRatingAnalytics("lesson", lessonId),
    ]);

    return {
      timeSeriesData,
      engagementMetrics,
      ratingAnalytics,
    };
  }

  static async getLessonEngagementReport(lessonId: string) {
    const lesson = await Lesson.findById(lessonId)
      .populate("topic", "title grade unit");
    
    if (!lesson) {
      throw new Error("Ders bulunamadı");
    }

    const [analytics, popularSections] = await Promise.all([
      this.getLessonAnalytics(lessonId, 30),
      this.getPopularLessonSections(lessonId),
    ]);

    return {
      lesson: {
        title: lesson.title,
        topic: lesson.topic,
        difficulty: lesson.difficulty,
        estimatedDuration: lesson.estimatedDuration,
      },
      analytics,
      popularSections,
      recommendations: this.generateLessonRecommendations(lesson, analytics),
    };
  }

  private static async getPopularLessonSections(lessonId: string) {
    // Analyze which parts of the lesson are most engaged with
    // This would typically use more detailed engagement tracking
    return {
      mostViewedExamples: [],
      mostReplayedVideos: [],
      mostUsedFormulas: [],
    };
  }

  private static generateLessonRecommendations(lesson: any, analytics: any) {
    const recommendations = [];

    if (analytics.engagementMetrics.completionRate < 50) {
      recommendations.push({
        type: "difficulty",
        message: "Tamamlama oranı düşük, ders içeriği gözden geçirilebilir",
        priority: "high",
      });
    }

    if (analytics.ratingAnalytics?.averageRating < 3) {
      recommendations.push({
        type: "quality",
        message: "Kullanıcı değerlendirmeleri düşük, içerik kalitesi iyileştirilebilir",
        priority: "medium",
      });
    }

    return recommendations;
  }

  // ==================== UTILITY METHODS ====================
  private static generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, "") // Remove invalid chars
      .replace(/\s+/g, "-") // Replace spaces with -
      .replace(/-+/g, "-") // Replace multiple - with single -
      .trim();
  }

  static async searchLessons(query: string, limit: number = 10) {
    const lessons = await Lesson.find(
      {
        $text: { $search: query },
        isPublished: true,
        isActive: true,
      },
      { score: { $meta: "textScore" } }
    )
      .populate("topic", "title slug grade unit")
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .select("title slug description topic order difficulty estimatedDuration stats")
      .lean();

    // Enhance with engagement data
    const lessonsWithEngagement = await Promise.all(
      lessons.map(async (lesson: any) => {
        const engagementMetrics = await StatsService.getEngagementMetrics(
          "lesson",
          lesson._id.toString(),
          7
        );

        return {
          ...lesson,
          engagementMetrics,
        };
      })
    );

    return lessonsWithEngagement;
  }

  static async getPopularLessons(limit: number = 10) {
    const popularLessons = await StatsService.getPopularContent(
      "lesson",
      limit,
      "week"
    );

    return popularLessons.map((stat: any) => ({
      ...stat.entityId.toObject(),
      viewCount: stat.viewCount,
      popularityScore: stat.popularityScore,
      completionRate: stat.completionCount > 0 
        ? (stat.completionCount / stat.viewCount) * 100 
        : 0,
    }));
  }

  static async getLessonsByDifficulty(topicId: string, difficulty: string) {
    const lessons = await Lesson.find({
      topic: new Types.ObjectId(topicId),
      difficulty,
      isPublished: true,
      isActive: true,
    })
      .sort({ order: 1 })
      .select("title slug order estimatedDuration stats")
      .lean();

    return lessons;
  }

  static async reorderLessons(topicId: string, lessonOrders: { lessonId: string; order: number }[]) {
    const bulkOps = lessonOrders.map(({ lessonId, order }) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(lessonId), topic: new Types.ObjectId(topicId) },
        update: { order },
      },
    }));

    await Lesson.bulkWrite(bulkOps);

    return await this.getLessonsByTopic(topicId, false);
  }

  // ==================== BATCH OPERATIONS ====================
  static async bulkUpdateLessons(updates: Array<{ lessonId: string; updateData: Partial<UpdateLessonDto> }>) {
    const bulkOps = updates.map(({ lessonId, updateData }) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(lessonId) },
        update: { 
          ...updateData,
          lastUpdatedBy: updateData.lastUpdatedBy ? new Types.ObjectId(updateData.lastUpdatedBy) : undefined,
        },
      },
    }));

    const result = await Lesson.bulkWrite(bulkOps);
    return result;
  }

  static async getLessonsWithLowEngagement(threshold: number = 30) {
    const lessons = await Lesson.find({
      isPublished: true,
      isActive: true,
    })
      .populate("topic", "title grade unit")
      .select("title slug topic stats");

    const lowEngagementLessons = await Promise.all(
      lessons.map(async (lesson) => {
        const engagementMetrics = await StatsService.getEngagementMetrics(
          "lesson",
          lesson._id.toString(),
          30
        );

        return {
          lesson: {
            _id: lesson._id,
            title: lesson.title,
            slug: lesson.slug,
            topic: lesson.topic,
          },
          engagementMetrics,
          needsAttention: engagementMetrics.completionRate < threshold,
        };
      })
    );

    return lowEngagementLessons.filter(lesson => lesson.needsAttention);
  }
}