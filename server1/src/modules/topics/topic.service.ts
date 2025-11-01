import Topic from "@/models/Topic";
import { StatsService } from "../stats/stats.service";
import { Types } from "mongoose";
import {
  CreateTopicDto,
  UpdateTopicDto,
  TopicFilters,
  TopicWithStats,
  TopicStats,
  ITopic,
} from "./types/topic.types";

export class TopicService {
  // ==================== TOPIC MANAGEMENT ====================
  static async createTopic(data: CreateTopicDto, userId: string) {
    // Generate slug from title
    const slug = this.generateSlug(data.title);

    // Check if slug already exists
    const existingTopic = await Topic.findOne({ slug });
    if (existingTopic) {
      throw new Error("Bu başlıkta bir konu zaten mevcut");
    }

    const topic = await Topic.create({
      ...data,
      slug,
      createdBy: new Types.ObjectId(userId),
      lastUpdatedBy: new Types.ObjectId(userId),
    });

    return topic;
  }

  static async getTopicById(topicId: string): Promise<TopicWithStats | null> {
    const topic = await Topic.findById(topicId)
      .populate("prerequisites", "title slug difficulty")
      .populate("relatedTopics", "title slug difficulty")
      .populate("createdBy", "profile.firstName profile.lastName")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName");

    if (!topic) return null;

    // Get topic stats
    const stats = await this.getTopicStats(topicId);

    return {
      ...topic.toObject(),
      stats,
      prerequisitesDetails: topic.prerequisites,
      relatedTopicsDetails: topic.relatedTopics,
    };
  }

  static async getTopicBySlug(slug: string): Promise<TopicWithStats | null> {
    const topic = await Topic.findOne({
      slug,
      isPublished: true,
      isActive: true,
    })
      .populate("prerequisites", "title slug difficulty")
      .populate("relatedTopics", "title slug difficulty")
      .populate("createdBy", "profile.firstName profile.lastName")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName");

    if (!topic) return null;

    const stats = await this.getTopicStats(topic._id.toString());

    return {
      ...topic.toObject(),
      stats,
      prerequisitesDetails: topic.prerequisites,
      relatedTopicsDetails: topic.relatedTopics,
    };
  }

  static async getAllTopics(
    filters: TopicFilters = {},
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

    if (filters.unit) {
      if (Array.isArray(filters.unit)) {
        query.unit = { $in: filters.unit };
      } else {
        query.unit = filters.unit;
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

    if (filters.tags && filters.tags.length > 0) {
      query.tags = { $in: filters.tags };
    }

    // Text search
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const [topics, total] = await Promise.all([
      Topic.find(query)
        .sort({ grade: 1, unit: 1, order: 1 })
        .skip(skip)
        .limit(limit)
        .populate("prerequisites", "title slug")
        .select("-keywords") // Sensitive data
        .lean(),

      Topic.countDocuments(query),
    ]);

    // Get stats for each topic
    const topicsWithStats = await Promise.all(
      topics.map(async (topic: ITopic) => {
        const stats = await this.getTopicStats(topic._id.toString());
        return {
          ...topic,
          stats,
        };
      })
    );

    return {
      topics: topicsWithStats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async updateTopic(topicId: string, updateData: UpdateTopicDto) {
    const topic = await Topic.findById(topicId);
    if (!topic) {
      throw new Error("Konu bulunamadı");
    }

    // If title is updated, generate new slug
    if (updateData.title && updateData.title !== topic.title) {
      updateData.slug = this.generateSlug(updateData.title);
    }

    const updatedTopic = await Topic.findByIdAndUpdate(
      topicId,
      {
        ...updateData,
        lastUpdatedBy: new Types.ObjectId(updateData.lastUpdatedBy),
      },
      { new: true, runValidators: true }
    )
      .populate("prerequisites", "title slug difficulty")
      .populate("relatedTopics", "title slug difficulty")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName");

    return updatedTopic;
  }

  static async deleteTopic(topicId: string) {
    const topic = await Topic.findByIdAndUpdate(
      topicId,
      { isActive: false },
      { new: true }
    );

    if (!topic) {
      throw new Error("Konu bulunamadı");
    }

    return topic;
  }

  static async publishTopic(topicId: string, userId: string) {
    const topic = await Topic.findByIdAndUpdate(
      topicId,
      {
        isPublished: true,
        lastUpdatedBy: new Types.ObjectId(userId),
      },
      { new: true }
    );

    if (!topic) {
      throw new Error("Konu bulunamadı");
    }

    return topic;
  }

  static async unpublishTopic(topicId: string, userId: string) {
    const topic = await Topic.findByIdAndUpdate(
      topicId,
      {
        isPublished: false,
        lastUpdatedBy: new Types.ObjectId(userId),
      },
      { new: true }
    );

    if (!topic) {
      throw new Error("Konu bulunamadı");
    }

    return topic;
  }

  // ==================== TOPIC STATS ====================
  static async getTopicStats(topicId: string): Promise<TopicStats> {
    // Bu kısım Lesson ve Quiz servisleri eklendikten sonra genişletilecek
    // Şimdilik temel istatistikler
    const stats = await StatsService.getStats("topic", topicId);

    return {
      totalLessons: 0, // Lesson servisi eklendikten sonra
      completedLessons: 0, // Lesson servisi eklendikten sonra
      totalQuizzes: 0, // Quiz servisi eklendikten sonra
      completedQuizzes: 0, // Quiz servisi eklendikten sonra
      progress: 0,
      timeSpent: stats?.viewCount || 0,
      averageScore: stats?.averageScore || 0,
    };
  }

  static async getTopicProgress(topicId: string, userId: string) {
    // Bu kısım kullanıcının topic'teki ilerlemesini hesaplayacak
    // Şimdilik placeholder
    return {
      completed: false,
      progress: 0,
      completedLessons: 0,
      totalLessons: 0,
      completedQuizzes: 0,
      totalQuizzes: 0,
      timeSpent: 0,
      lastActivity: new Date(),
    };
  }

  // ==================== TOPIC HIERARCHY ====================
  static async getTopicsByGrade(grade: number, onlyPublished: boolean = true) {
    const filter: any = { grade };
    if (onlyPublished) {
      filter.isPublished = true;
      filter.isActive = true;
    }

    const topics = await Topic.find(filter)
      .sort({ unit: 1, order: 1 })
      .populate("prerequisites", "title slug")
      .select(
        "title slug description unit order difficulty estimatedDuration thumbnail"
      );

    // Group by unit
    const topicsByUnit = topics.reduce((acc, topic) => {
      const unit = topic.unit;
      if (!acc[unit]) {
        acc[unit] = [];
      }
      acc[unit].push(topic);
      return acc;
    }, {} as Record<number, any[]>);

    return topicsByUnit;
  }

  static async getPrerequisiteTree(topicId: string) {
    const topic = await Topic.findById(topicId).populate(
      "prerequisites",
      "title slug prerequisites"
    );

    if (!topic) return null;

    const tree = {
      topic: {
        _id: topic._id,
        title: topic.title,
        slug: topic.slug,
      },
      prerequisites: await Promise.all(
        topic.prerequisites.map(async (prereq: any) => {
          return await this.getPrerequisiteTree(prereq._id.toString());
        })
      ),
    };

    return tree;
  }

  static async getRelatedTopics(topicId: string, limit: number = 5) {
    const topic = await Topic.findById(topicId);
    if (!topic) return [];

    const relatedTopics = await Topic.find({
      _id: { $in: topic.relatedTopics },
      isPublished: true,
      isActive: true,
    })
      .limit(limit)
      .select("title slug description difficulty thumbnail estimatedDuration")
      .lean();

    return relatedTopics;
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

  static async searchTopics(query: string, limit: number = 10) {
    const topics = await Topic.find(
      {
        $text: { $search: query },
        isPublished: true,
        isActive: true,
      },
      { score: { $meta: "textScore" } }
    )
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .select("title slug description grade unit difficulty thumbnail")
      .lean();

    return topics;
  }

  static async getPopularTopics(limit: number = 10) {
    const popularTopics = await StatsService.getPopularContent(
      "topic",
      limit,
      "week"
    );

    return popularTopics.map((stat: any) => ({
      ...stat.entityId.toObject(),
      viewCount: stat.viewCount,
      popularityScore: stat.popularityScore,
    }));
  }

  static async getTopicsByDifficulty(grade: number, difficulty: string) {
    return await Topic.find({
      grade,
      difficulty,
      isPublished: true,
      isActive: true,
    })
      .sort({ unit: 1, order: 1 })
      .select("title slug unit order estimatedDuration thumbnail")
      .lean();
  }

  static async validatePrerequisites(
    topicId: string,
    userId: string
  ): Promise<boolean> {
    const topic = await Topic.findById(topicId).populate("prerequisites");
    if (!topic || topic.prerequisites.length === 0) return true;

    // Bu kısım kullanıcının önkoşul topic'leri tamamlayıp tamamlamadığını kontrol edecek
    // Şimdilik her zaman true dönüyor
    return true;
  }
}
