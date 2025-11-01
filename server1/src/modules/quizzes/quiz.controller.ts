import { QuizService } from "./quiz.service";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";
import {
  CreateQuizDto,
  UpdateQuizDto,
  QuizFilters,
  QuizAttempt,
} from "./types/quiz.types";

export const createQuiz = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const quizData: CreateQuizDto = req.body;

    // Validation
    if (!quizData.title || !quizData.settings || !quizData.questions) {
      throw new ApiError(400, "Title, settings ve questions zorunludur");
    }

    if (quizData.questions.length === 0) {
      throw new ApiError(400, "En az bir soru gereklidir");
    }

    const quiz = await QuizService.createQuiz(quizData, userId);

    res.status(201).json({
      success: true,
      data: quiz,
      message: "Quiz başarıyla oluşturuldu",
    });
  } catch (error) {
    next(error);
  }
};

export const getQuiz = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!id) {
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const quiz = await QuizService.getQuizById(id);

    if (!quiz) {
      throw new ApiError(404, "Quiz bulunamadı");
    }

    // Check if user can access unpublished quiz
    if (
      !quiz.isPublished &&
      (!userId || (req as any).user?.role === "student")
    ) {
      throw new ApiError(403, "Bu quize erişim izniniz yok");
    }

    res.json({
      success: true,
      data: quiz,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllQuizzes = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      topic,
      lesson,
      difficulty,
      isPublished,
      isActive,
      search,
      hasCalculations,
      hasEssays,
      page = 1,
      limit = 10,
    } = req.query;

    const filters: QuizFilters = {};

    if (topic) filters.topic = topic as string;
    if (lesson) filters.lesson = lesson as string;
    if (difficulty) filters.difficulty = difficulty as string;
    if (isPublished !== undefined) filters.isPublished = isPublished === "true";
    if (isActive !== undefined) filters.isActive = isActive === "true";
    if (search) filters.search = search as string;
    if (hasCalculations !== undefined)
      filters.hasCalculations = hasCalculations === "true";
    if (hasEssays !== undefined) filters.hasEssays = hasEssays === "true";

    const result = await QuizService.getAllQuizzes(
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

export const updateQuiz = async (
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
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const updateData: UpdateQuizDto = {
      ...req.body,
      lastUpdatedBy: userId,
    };

    const quiz = await QuizService.updateQuiz(id, updateData);

    res.json({
      success: true,
      data: quiz,
      message: "Quiz başarıyla güncellendi",
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQuiz = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const quiz = await QuizService.deleteQuiz(id);

    res.json({
      success: true,
      data: quiz,
      message: "Quiz başarıyla silindi",
    });
  } catch (error) {
    next(error);
  }
};

export const publishQuiz = async (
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
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const quiz = await QuizService.publishQuiz(id, userId);

    res.json({
      success: true,
      data: quiz,
      message: "Quiz yayınlandı",
    });
  } catch (error) {
    next(error);
  }
};

export const unpublishQuiz = async (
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
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const quiz = await QuizService.unpublishQuiz(id, userId);

    res.json({
      success: true,
      data: quiz,
      message: "Quiz yayından kaldırıldı",
    });
  } catch (error) {
    next(error);
  }
};

export const startQuizAttempt = async (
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
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const attempt = await QuizService.startQuizAttempt(id, userId);

    res.json({
      success: true,
      data: attempt,
    });
  } catch (error) {
    next(error);
  }
};

export const submitQuizAttempt = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    const { answers, timeSpent } = req.body;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    if (!answers || !Array.isArray(answers)) {
      throw new ApiError(400, "Geçerli answers gereklidir");
    }

    if (!timeSpent || timeSpent <= 0) {
      throw new ApiError(400, "Geçerli timeSpent gereklidir");
    }

    const attemptData: QuizAttempt = {
      quizId: id,
      userId,
      answers,
      score: 0, // Will be calculated
      passed: false, // Will be calculated
      timeSpent,
      completedAt: new Date(),
    };

    const result = await QuizService.submitQuizAttempt(attemptData);

    res.json({
      success: true,
      data: result,
      message: "Quiz tamamlandı",
    });
  } catch (error) {
    next(error);
  }
};

export const getQuizProgress = async (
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
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const progress = await QuizService.getQuizProgress(id, userId);

    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuizzesByTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { topicId } = req.params;
    const { onlyPublished = "true" } = req.query;

    if (!topicId) {
      throw new ApiError(400, "Topic ID gereklidir");
    }

    const quizzes = await QuizService.getQuizzesByTopic(
      topicId,
      onlyPublished === "true"
    );

    res.json({
      success: true,
      data: quizzes,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuizzesByLesson = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { lessonId } = req.params;
    const { onlyPublished = "true" } = req.query;

    if (!lessonId) {
      throw new ApiError(400, "Lesson ID gereklidir");
    }

    const quizzes = await QuizService.getQuizzesByLesson(
      lessonId,
      onlyPublished === "true"
    );

    res.json({
      success: true,
      data: quizzes,
    });
  } catch (error) {
    next(error);
  }
};

export const searchQuizzes = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q) {
      throw new ApiError(400, "Arama sorgusu gereklidir");
    }

    const quizzes = await QuizService.searchQuizzes(
      q as string,
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: quizzes,
    });
  } catch (error) {
    next(error);
  }
};

export const getPopularQuizzes = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { limit = 10 } = req.query;

    const quizzes = await QuizService.getPopularQuizzes(
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: quizzes,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuizAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    if (!id) {
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const analytics = await QuizService.getQuizAnalytics(
      id,
      parseInt(days as string)
    );

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};
