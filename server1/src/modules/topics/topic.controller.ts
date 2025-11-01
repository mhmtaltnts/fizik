import { TopicService } from "./topic.service";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";
import {
  CreateTopicDto,
  UpdateTopicDto,
  TopicFilters,
} from "./types/topic.types";

export const createTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    // Check if user has permission (teacher, admin, moderator)
    const userRole = (req as any).user?.role;
    if (!["teacher", "admin", "moderator"].includes(userRole)) {
      throw new ApiError(403, "Konu oluşturmak için yetkiniz yok");
    }

    const topicData: CreateTopicDto = req.body;

    // Validation
    if (
      !topicData.title ||
      !topicData.description ||
      !topicData.grade ||
      !topicData.unit
    ) {
      throw new ApiError(400, "Title, description, grade ve unit zorunludur");
    }

    if (topicData.grade < 9 || topicData.grade > 12) {
      throw new ApiError(400, "Grade 9-12 arasında olmalıdır");
    }

    const topic = await TopicService.createTopic(topicData, userId);

    res.status(201).json({
      success: true,
      data: topic,
      message: "Konu başarıyla oluşturuldu",
    });
  } catch (error) {
    next(error);
  }
};

export const getTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!id) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const topic = await TopicService.getTopicById(id);

    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    // Check if user can access unpublished topic
    if (
      !topic.isPublished &&
      (!userId || (req as any).user?.role === "student")
    ) {
      throw new ApiError(403, "Bu konuya erişim izniniz yok");
    }

    res.json({
      success: true,
      data: topic,
    });
  } catch (error) {
    next(error);
  }
};

export const getTopicBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { slug } = req.params;
    const userId = (req as any).user?.id;

    if (!slug) {
      throw new ApiError(400, "Topic slug gereklidir");
    }

    const topic = await TopicService.getTopicBySlug(slug);

    if (!topic) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    res.json({
      success: true,
      data: topic,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllTopics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      grade,
      unit,
      difficulty,
      isPublished,
      isActive,
      search,
      tags,
      page = 1,
      limit = 10,
    } = req.query;

    const filters: TopicFilters = {};

    if (grade) {
      if (Array.isArray(grade)) {
        filters.grade = grade.map((g) => parseInt(g as string));
      } else {
        filters.grade = parseInt(grade as string);
      }
    }

    if (unit) {
      if (Array.isArray(unit)) {
        filters.unit = unit.map((u) => parseInt(u as string));
      } else {
        filters.unit = parseInt(unit as string);
      }
    }

    if (difficulty) filters.difficulty = difficulty as string;
    if (isPublished !== undefined) filters.isPublished = isPublished === "true";
    if (isActive !== undefined) filters.isActive = isActive === "true";
    if (search) filters.search = search as string;
    if (tags) {
      filters.tags = Array.isArray(tags)
        ? (tags as string[])
        : [tags as string];
    }

    const result = await TopicService.getAllTopics(
      filters,
      parseInt(page as string),
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const updateData: UpdateTopicDto = {
      ...req.body,
      lastUpdatedBy: userId,
    };

    const topic = await TopicService.updateTopic(id, updateData);

    res.json({
      success: true,
      data: topic,
      message: "Konu başarıyla güncellendi",
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const topic = await TopicService.deleteTopic(id);

    res.json({
      success: true,
      data: topic,
      message: "Konu başarıyla silindi",
    });
  } catch (error) {
    next(error);
  }
};

export const publishTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const topic = await TopicService.publishTopic(id, userId);

    res.json({
      success: true,
      data: topic,
      message: "Konu yayınlandı",
    });
  } catch (error) {
    next(error);
  }
};

export const unpublishTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const topic = await TopicService.unpublishTopic(id, userId);

    res.json({
      success: true,
      data: topic,
      message: "Konu yayından kaldırıldı",
    });
  } catch (error) {
    next(error);
  }
};

export const getTopicsByGrade = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { grade } = req.params;
    const { onlyPublished = "true" } = req.query;

    if (!grade) {
      throw new ApiError(400, "Grade gereklidir");
    }

    const topics = await TopicService.getTopicsByGrade(
      parseInt(grade),
      onlyPublished === "true"
    );

    res.json({
      success: true,
      data: topics,
    });
  } catch (error) {
    next(error);
  }
};

export const getPrerequisiteTree = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const tree = await TopicService.getPrerequisiteTree(id);

    if (!tree) {
      throw new ApiError(404, "Konu bulunamadı");
    }

    res.json({
      success: true,
      data: tree,
    });
  } catch (error) {
    next(error);
  }
};

export const getRelatedTopics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { limit = 5 } = req.query;

    if (!id) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const relatedTopics = await TopicService.getRelatedTopics(
      id,
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: relatedTopics,
    });
  } catch (error) {
    next(error);
  }
};

export const searchTopics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q) {
      throw new ApiError(400, "Arama sorgusu gereklidir");
    }

    const topics = await TopicService.searchTopics(
      q as string,
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: topics,
    });
  } catch (error) {
    next(error);
  }
};

export const getPopularTopics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { limit = 10 } = req.query;

    const topics = await TopicService.getPopularTopics(
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: topics,
    });
  } catch (error) {
    next(error);
  }
};

export const getTopicProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const progress = await TopicService.getTopicProgress(id, userId);

    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

export const validatePrerequisites = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const isValid = await TopicService.validatePrerequisites(id, userId);

    res.json({
      success: true,
      data: { isValid },
    });
  } catch (error) {
    next(error);
  }
};
