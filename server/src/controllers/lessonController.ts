import { Request, Response } from "express";
import Lesson from "../models/Lesson.js";
import Topic from "../models/Topic.js";
import User from "../models/User.js";
import createSlug from "../utils/createSlug.js";
import handleError from "../utils/handleError.js";
import { AuthenticatedRequest } from "../types/auth.js";
import { StatsService } from "@/services/statsService.js";
import { ReviewService } from "@/services/reviewService.js";

// Types

interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  topic?: string;
  difficulty?: string;
  isPublished?: boolean | string;
  sortBy?: string;
  sortOrder?: string;
}

interface CreateLessonRequest extends AuthenticatedRequest {
  body: {
    title: string;
    topic: string;
    description?: string;
    content?: any;
    difficulty?: string;
    estimatedDuration?: number;
    xpReward?: number;
    isPublished?: boolean;
    [key: string]: any;
  };
}

interface UpdateLessonRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
  body: {
    title?: string;
    topic?: string;
    description?: string;
    content?: any;
    difficulty?: string;
    estimatedDuration?: number;
    xpReward?: number;
    isPublished?: boolean;
    [key: string]: any;
  };
}

interface PublishStatusRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
  body: {
    isPublished: boolean;
  };
}

interface CompleteLessonRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
}

interface LessonsByTopicRequest extends AuthenticatedRequest {
  params: {
    topicId: string;
  };
  query: {
    isPublished?: string;
  };
}

// Response interface
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  total?: number;
  pages?: number;
  code?: string;
}

/**
 * @desc    Tüm dersleri listele
 * @route   GET /api/lessons
 * @access  Public
 */
export const getAllLessons = async (
  req: Request,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      topic,
      difficulty,
      isPublished,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query as QueryParams;

    const query: any = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { "content.theory.keyPoints": { $regex: search, $options: "i" } },
      ];
    }

    if (topic) query.topic = topic;
    if (difficulty) query.difficulty = difficulty;
    if (isPublished !== undefined) query.isPublished = isPublished === "true";

    const [lessons, total] = await Promise.all([
      Lesson.find(query)
        .populate("topic", "title slug grade unit")
        .populate("createdBy", "profile.firstName profile.lastName")
        .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
      Lesson.countDocuments(query),
    ]);

    res.json({
      success: true,
      count: lessons.length,
      total,
      pages: Math.ceil(total / Number(limit)),
      data: lessons,
    });
  } catch (error: any) {
    console.error("Error getting all lessons:", error);
    handleError(res, 500, "Dersler getirilirken hata oluştu");
  }
};

/**
 * @desc    Yeni ders oluştur
 * @route   POST /api/lessons
 * @access  Private/Teacher,Admin
 */
export const createLesson = async (
  req: CreateLessonRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const { title, topic } = req.body;

    if (!req.user) {
      handleError(res, 401, "Yetkilendirme gerekli");
      return;
    }

    // Konu var mı kontrol et
    const topicExists = await Topic.findById(topic);
    if (!topicExists) {
      handleError(res, 404, "Konu bulunamadı");
      return;
    }

    // Slug oluştur
    let slug = createSlug(title);
    const existingLesson = await Lesson.findOne({ slug });
    if (existingLesson) {
      slug = `${slug}-${Date.now()}`;
    }

    const lesson = new Lesson({
      ...req.body,
      slug,
      createdBy: req.user.id,
      lastUpdatedBy: req.user.id,
    });

    await lesson.save();

    // Konuya ders ekle
    await Topic.findByIdAndUpdate(topic, {
      $inc: { "stats.totalLessons": 1 },
    });

    const populatedLesson = await lesson.populate([
      { path: "topic", select: "title slug" },
      { path: "createdBy", select: "profile.firstName profile.lastName" },
    ]);

    res.status(201).json({
      success: true,
      data: populatedLesson,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      handleError(res, 400, "Bu başlıkla zaten bir ders var");
      return;
    }
    handleError(res, 500, "Ders oluşturulamadı");
  }
};

/**
 * @desc    Tek ders detayını getir
 * @route   GET /api/lessons/:id
 * @access  Public
 */
export const getLessonById = async (
  req: Request,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const lesson = await Lesson.findById(req.params.id)
      .populate("topic", "title slug grade unit")
      .populate("createdBy", "profile.firstName profile.lastName")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName");

    if (!lesson) {
      handleError(res, 404, "Ders bulunamadı");
      return;
    }

    // Yayınlanmamış derslere sadece admin/öğretmen erişebilir
    const authReq = req as AuthenticatedRequest;
    if (
      !lesson.isPublished &&
      (!authReq.user || !["admin", "teacher"].includes(authReq.user.role))
    ) {
      handleError(res, 403, "Bu derse erişim izniniz yok");
      return;
    }

    // Görüntülenme sayısını artır
    lesson.stats.viewCount += 1;
    await lesson.save();

    res.json({
      success: true,
      data: lesson,
    });
  } catch (error: any) {
    if (error.name === "CastError") {
      handleError(res, 400, "Geçersiz ders ID");
      return;
    }
    handleError(res, 500, "Ders getirilirken hata oluştu");
  }
};

/**
 * @desc    Ders güncelle
 * @route   PUT /api/lessons/:id
 * @access  Private/Teacher,Admin
 */
export const updateLesson = async (
  req: UpdateLessonRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    if (!req.user) {
      handleError(res, 401, "Yetkilendirme gerekli");
      return;
    }

    let lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      handleError(res, 404, "Ders bulunamadı");
      return;
    }

    // Sadece oluşturan veya admin güncelleyebilir
    if (
      lesson.createdBy.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      handleError(res, 403, "Bu dersi güncelleme yetkiniz yok");
      return;
    }

    // Slug güncellemesi
    if (req.body.title && req.body.title !== lesson.title) {
      let slug = createSlug(req.body.title);
      const existingLesson = await Lesson.findOne({
        slug,
        _id: { $ne: lesson._id },
      });
      if (existingLesson) {
        slug = `${slug}-${Date.now()}`;
      }
      req.body.slug = slug;
    }

    lesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdatedBy: req.user.id },
      { new: true, runValidators: true }
    ).populate("topic", "title slug");

    res.json({
      success: true,
      data: lesson,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      handleError(res, 400, "Bu başlıkla zaten bir ders var");
      return;
    }
    handleError(res, 500, "Ders güncelleme başarısız");
  }
};

/**
 * @desc    Ders yayın durumunu güncelle
 * @route   PATCH /api/lessons/:id/publish
 * @access  Private/Teacher,Admin
 */
export const updatePublishStatus = async (
  req: PublishStatusRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    if (!req.user) {
      handleError(res, 401, "Yetkilendirme gerekli");
      return;
    }

    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      handleError(res, 404, "Ders bulunamadı");
      return;
    }

    // Sadece oluşturan veya admin değiştirebilir
    if (
      lesson.createdBy.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      handleError(res, 403, "Bu işlem için yetkiniz yok");
      return;
    }

    lesson.isPublished = req.body.isPublished;
    lesson.lastUpdatedBy = req.user.id;
    await lesson.save();

    res.json({
      success: true,
      data: lesson,
    });
  } catch (error: any) {
    console.error(error);
    handleError(res, 500, "Yayın durumu güncellenemedi");
  }
};

/**
 * @desc    Ders sil
 * @route   DELETE /api/lessons/:id
 * @access  Private/Teacher,Admin
 */
export const deleteLesson = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    if (!req.user) {
      handleError(res, 401, "Yetkilendirme gerekli");
      return;
    }

    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      handleError(res, 404, "Ders bulunamadı");
      return;
    }

    // Sadece oluşturan veya admin silebilir
    if (
      lesson.createdBy.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      handleError(res, 403, "Bu dersi silme yetkiniz yok");
      return;
    }

    await lesson.deleteOne();

    // Konudan ders sayısını azalt
    await Topic.findByIdAndUpdate(lesson.topic, {
      $inc: { "stats.totalLessons": -1 },
    });

    res.json({
      success: true,
      data: {},
    });
  } catch (error: any) {
    console.error(error);
    handleError(res, 500, "Ders silinemedi");
  }
};

/**
 * @desc    Ders tamamlama işlemi
 * @route   POST /api/lessons/:id/complete
 * @access  Private
 */
export const completeLesson = async (
  req: CompleteLessonRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    if (!req.user) {
      handleError(res, 401, "Yetkilendirme gerekli");
      return;
    }

    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      handleError(res, 404, "Ders bulunamadı");
      return;
    }

    // Kullanıcının bu dersi daha önce tamamlayıp tamamlamadığını kontrol et
    const user = await User.findById(req.user.id);
    if (user && user.progress.completedLessons.includes(lesson._id)) {
      handleError(res, 400, "Bu dersi zaten tamamladınız");
      return;
    }

    // Kullanıcıya XP ekle ve tamamlanan derslere ekle
    if (user) {
      user.progress.completedLessons.push(lesson._id);
      user.progress.totalXP += lesson.xpReward;
      await user.save();
    }

    // Ders istatistiklerini güncelle
    lesson.stats.completionCount += 1;
    await lesson.save();

    res.json({
      success: true,
      data: { xpEarned: lesson.xpReward },
    });
  } catch (error: any) {
    console.error(error);
    handleError(res, 500, "Ders tamamlama işlemi başarısız");
  }
};

/**
 * @desc    Get all lessons by topic ID
 * @route   GET /api/lessons/topic/:topicId
 * @access  Public
 */
export const getLessonsByTopic = async (
  req: LessonsByTopicRequest,
  res: Response<ApiResponse<any>>
): Promise<void> => {
  try {
    const { topicId } = req.params;
    const { isPublished = "true" } = req.query;

    // Validate topic exists
    const topic = await Topic.findById(topicId);
    if (!topic) {
      res.status(404).json({
        success: false,
        message: "Topic not found",
        code: "TOPIC_NOT_FOUND",
      });
      return;
    }

    // Build query
    const query: any = {
      topic: topicId,
      isActive: true,
    };

    // For non-admins, only show published lessons
    if (!req.user?.role || !["admin", "teacher"].includes(req.user.role)) {
      query.isPublished = isPublished !== "false";
    }

    const lessons = await Lesson.find(query)
      .select("-content.media -content.formulas") // Exclude heavy fields
      .populate("topic", "title slug grade unit")
      .populate("createdBy", "profile.firstName profile.lastName")
      .sort({ order: 1, createdAt: 1 })
      .lean();

    res.json({
      success: true,
      count: lessons.length,
      data: lessons,
    });
  } catch (error: any) {
    console.error("Error getting lessons by topic:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get lessons",
      code: "SERVER_ERROR",
    });
  }
};

export const getLessonStats = async (req: Request, res: Response) => {
  if (!req.params.id) {
    return res.status(400).json({ message: "Invalid request" });
  }
  const [lesson, stats, reviews] = await Promise.all([
    Lesson.findById(req.params.id),
    StatsService.getStats("lesson", req.params.id),
    ReviewService.getReviews("lesson", req.params.id, 1, 5),
  ]);

  res.json({ lesson, stats, reviews });
};
