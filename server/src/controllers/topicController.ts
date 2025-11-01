// controllers/topicController.ts
import { NextFunction, Request, Response } from "express";
import Topic, { ITopic } from "../models/Topic.js";
import DailyActivity from "../models/DailyActivity.js";
import Lesson from "../models/Lesson.js";
import { Quiz } from "../models/Quiz.js";
import createSlug from "../utils/createSlug.js";
import handleError from "../utils/handleError.js";
import {
  BulkUpdateRequest,
  CreateTopicRequest,
  GetTopicRequest,
  ListTopicsRequest,
  SearchSuggestionRequest,
  UpdateTopicRequest,
  UpdateTopicStatusRequest,
} from "@/types/topic.types.js";
import { AuthenticatedRequest } from "@/types/auth.js";
import ApiError from "@/utils/ApiError.js";
import { th } from "date-fns/locale";

// List topics
export const listTopics = async (
  req: ListTopicsRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      page = "1",
      limit = "10",
      search = "",
      grade,
      unit,
      difficulty,
      isPublished,
      isActive,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // Query builder
    const query: any = {};

    if (search) {
      query.$text = { $search: search };
    }

    if (grade) query.grade = parseInt(grade);
    if (unit) query.unit = parseInt(unit);
    if (difficulty) query.difficulty = difficulty;
    if (isPublished !== undefined) query.isPublished = isPublished === "true";
    if (isActive !== undefined) query.isActive = isActive === "true";

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Sort object
    const sort: any = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    // Execute query
    const [topics, totalCount] = await Promise.all([
      Topic.find(query)
        .populate("prerequisites", "title slug")
        .populate("relatedTopics", "title slug")
        .populate("createdBy", "profile.firstName profile.lastName email")
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Topic.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.status(200).json({
      success: true,
      data: {
        topics,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          hasNextPage,
          hasPrevPage,
          limit: limitNum,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await Topic.aggregate([
      {
        $group: {
          _id: null,
          totalTopics: { $sum: 1 },
          publishedTopics: {
            $sum: { $cond: ["$isPublished", 1, 0] },
          },
          draftTopics: {
            $sum: { $cond: ["$isPublished", 0, 1] },
          },
          activeTopics: {
            $sum: { $cond: ["$isActive", 1, 0] },
          },
          averageDuration: { $avg: "$estimatedDuration" },
          totalViews: { $sum: "$stats.viewCount" },
        },
      },
      {
        $project: {
          _id: 0,
          totalTopics: 1,
          publishedTopics: 1,
          draftTopics: 1,
          activeTopics: 1,
          averageDuration: { $round: ["$averageDuration", 0] },
          totalViews: 1,
        },
      },
    ]);

    const gradeStats = await Topic.aggregate([
      { $group: { _id: "$grade", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const difficultyStats = await Topic.aggregate([
      { $group: { _id: "$difficulty", count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: stats[0] || {},
        byGrade: gradeStats,
        byDifficulty: difficultyStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const searchSuggestion = async (
  req: SearchSuggestionRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { q } = req.query;

    if (!q) {
      throw new ApiError(400, "Arama terimi gereklidir");
    }

    const suggestions = await Topic.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { tags: { $in: [new RegExp(q, "i")] } },
        { keywords: { $in: [new RegExp(q, "i")] } },
      ],
      isActive: true,
    })
      .select("title slug")
      .limit(10)
      .lean();

    res.status(200).json({
      success: true,
      data: suggestions,
    });
  } catch (error) {
    next(error);
  }
};

// Tek bir konu detayını getir
export const getTopicBySlug = async (
  req: GetTopicRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;

    if (!slug) {
      throw new ApiError(400, "Konu slug'i gereklidir");
    }

    const topic = await Topic.findOne({ slug })
      .populate("prerequisites", "title slug grade unit")
      .populate("relatedTopics", "title slug grade unit");

    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    res.status(200).json({
      success: true,
      data: topic,
    });
  } catch (error) {
    next(error);
  }
};

export const getTopicById = async (
  req: GetTopicRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Konu ID'si gereklidir");
    }

    const topic = await Topic.findById(id)
      .populate("prerequisites", "title slug grade unit")
      .populate("relatedTopics", "title slug grade unit")
      .populate("createdBy", "profile.firstName profile.lastName email")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName email");

    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    res.status(200).json({
      success: true,
      data: topic,
    });
  } catch (error: any) {
    next(error);
  }
};

export const createTopic = async (
  req: CreateTopicRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Slug oluşturma işlemini req.body'den bağımsız yap
    const slug = req.body.slug || createSlug(req.body.title);

    // Slug benzersizliğini kontrol et
    let uniqueSlug = slug;
    const existingTopic = await Topic.findOne({ slug: uniqueSlug });
    if (existingTopic) {
      uniqueSlug = `${slug}-${Date.now()}`;
    }

    const topicData = {
      ...req.body,
      slug: uniqueSlug,
      createdBy: req.user!.id,
      lastUpdatedBy: req.user!.id,
    };

    const topic = new Topic(topicData);
    await topic.save();

    await topic.populate([
      { path: "prerequisites", select: "title slug" },
      { path: "relatedTopics", select: "title slug" },
      { path: "createdBy", select: "profile.lastName profile.firstName email" },
    ]);

    res.status(201).json({
      success: true,
      message: "Konu başarıyla oluşturuldu",
      data: topic,
    });
  } catch (error: any) {
    next(error);
  }
};

export const updateTopic = async (
  req: UpdateTopicRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = {
      ...req.body,
      lastUpdatedBy: req.user!.id,
    };

    // Slug güncelleniyorsa benzersizlik kontrolü
    if (updateData.slug) {
      const existingTopic = await Topic.findOne({
        slug: updateData.slug,
        _id: { $ne: id },
      });
      if (existingTopic) {
        throw new ApiError(409, "Bu slug'de bir konu zaten var");
      }
    }

    const topic = await Topic.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("prerequisites", "title slug")
      .populate("relatedTopics", "title slug")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName email");

    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    res.status(200).json({
      success: true,
      message: "Konu başarıyla güncellendi",
      data: topic,
    });
  } catch (error: any) {
    next(error);
  }
};

export const updateTopicStatus = async (
  req: UpdateTopicStatusRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive, isPublished } = req.body;
    const updateData: any = { lastUpdatedBy: req.user!.id };

    if (isActive !== undefined) updateData.isActive = isActive;
    if (isPublished !== undefined) updateData.isPublished = isPublished;

    const topic = await Topic.findByIdAndUpdate(id, updateData, {
      new: true,
    }).select("title slug isActive isPublished");

    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    res.status(200).json({
      success: true,
      message: "Durum başarıyla güncellendi",
      data: topic,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTopic = async (
  req: GetTopicRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "ID gereklidir");
    }

    const topic = await Topic.findById(id);
    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    // İlişkili kayıt kontrolü
    const [hasLessons, hasQuizzes] = await Promise.all([
      Lesson.exists({ topic: topic._id }),
      Quiz.exists({ topic: topic._id }),
    ]);

    if (hasLessons || hasQuizzes) {
      throw new ApiError(
        409,
        "Konu ile iliskili ders veya sınav bulunmaktadır"
      );
    }

    await topic.deleteOne();

    res.status(204).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

// Konu istatistiklerini getir
export const getTopicStats = async (
  req: GetTopicRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "ID gereklidir");
    }

    const topic = await Topic.findById(id).select("stats title slug");

    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    // Ek istatistikler
    const [completionStats] = await DailyActivity.aggregate([
      { $unwind: "$activities" },
      { $match: { "activities.resourceId": topic._id } },
      { $group: { _id: null, totalViews: { $sum: 1 } } },
    ]);

    const stats = {
      ...topic.stats.toObject(),
      totalViews: completionStats?.totalViews || 0,
    };

    res.status(200).json({
      success: true,
      data: {
        topic: {
          _id: topic._id,
          title: topic.title,
          slug: topic.slug,
        },
        stats,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getRelatedTopics = async (
  req: GetTopicRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "ID gereklidir");
    }

    const topic = await Topic.findById(id).populate(
      "relatedTopics",
      "title slug grade unit difficulty estimatedDuration"
    );

    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    // Ayrıca aynı grade/unit'teki diğer konuları da öner
    const similarTopics = await Topic.find({
      _id: { $ne: id },
      grade: topic.grade,
      unit: topic.unit,
      isActive: true,
      isPublished: true,
    })
      .select("title slug grade unit difficulty estimatedDuration")
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        relatedTopics: topic.relatedTopics,
        similarTopics,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPrerequisites = async (
  req: GetTopicRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "ID gereklidir");
    }

    const topic = await Topic.findById(id).populate(
      "prerequisites",
      "title slug grade unit difficulty estimatedDuration isPublished"
    );

    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    res.status(200).json({
      success: true,
      data: topic.prerequisites,
    });
  } catch (error) {
    next(error);
  }
};

export const createDuplicate = async (
  req: GetTopicRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "ID gereklidir");
    }

    const originalTopic = await Topic.findById(id);

    if (!originalTopic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    const duplicatedData = {
      ...originalTopic.toObject(),
      _id: undefined,
      title: `${originalTopic.title} (Kopya)`,
      slug: `${originalTopic.slug}-copy-${Date.now()}`,
      isPublished: false,
      createdBy: req.user!.id,
      lastUpdatedBy: req.user!.id,
      stats: {
        totalLessons: 0,
        totalQuizzes: 0,
        averageCompletion: 0,
        popularityScore: 0,
        viewCount: 0,
      },
    };

    const duplicatedTopic = new Topic(duplicatedData);
    await duplicatedTopic.save();

    res.status(201).json({
      success: true,
      message: "Konu başarıyla kopyalandı",
      data: duplicatedTopic,
    });
  } catch (error) {
    next(error);
  }
};

export const bulkUpdate = async (
  req: BulkUpdateRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { ids, updates } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      throw new ApiError(400, "ID'ler gereklidir");
    }

    const updateData = {
      ...updates,
      lastUpdatedBy: req.user!.id,
    };

    const result = await Topic.updateMany({ _id: { $in: ids } }, updateData);

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} konu güncellendi`,
      data: {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};
