import { QuizResultService } from "./quiz-result.service";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";
import {
  CreateQuizResultDto,
  QuizResultFilters,
} from "./types/quiz-result.types";

export const createQuizResult = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const resultData: CreateQuizResultDto = req.body;

    // Validation
    if (!resultData.user || !resultData.quiz || !resultData.answers) {
      throw new ApiError(400, "User, quiz ve answers zorunludur");
    }

    if (resultData.score < 0 || resultData.totalQuestions <= 0) {
      throw new ApiError(400, "Geçerli score ve totalQuestions gereklidir");
    }

    const result = await QuizResultService.createQuizResult(resultData);

    res.status(201).json({
      success: true,
      data: result,
      message: "Quiz sonucu kaydedildi",
    });
  } catch (error) {
    next(error);
  }
};

export const getQuizResult = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Result ID gereklidir");
    }

    const result = await QuizResultService.getQuizResultById(id);

    if (!result) {
      throw new ApiError(404, "Quiz sonucu bulunamadı");
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserQuizResults = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userId } = req.params;
    const {
      quiz,
      isPassed,
      startDate,
      endDate,
      minScore,
      maxScore,
      page = 1,
      limit = 10,
    } = req.query;

    if (!userId) {
      throw new ApiError(400, "User ID gereklidir");
    }

    const filters: QuizResultFilters = {};

    if (quiz) filters.quiz = quiz as string;
    if (isPassed !== undefined) filters.isPassed = isPassed === "true";
    if (startDate) filters.startDate = new Date(startDate as string);
    if (endDate) filters.endDate = new Date(endDate as string);
    if (minScore) filters.minScore = parseInt(minScore as string);
    if (maxScore) filters.maxScore = parseInt(maxScore as string);

    const result = await QuizResultService.getUserQuizResults(
      userId,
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

export const getQuizResults = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      user,
      quiz,
      topic,
      lesson,
      isPassed,
      startDate,
      endDate,
      minScore,
      maxScore,
      page = 1,
      limit = 10,
    } = req.query;

    const filters: QuizResultFilters = {};

    if (user) filters.user = user as string;
    if (quiz) filters.quiz = quiz as string;
    if (topic) filters.topic = topic as string;
    if (lesson) filters.lesson = lesson as string;
    if (isPassed !== undefined) filters.isPassed = isPassed === "true";
    if (startDate) filters.startDate = new Date(startDate as string);
    if (endDate) filters.endDate = new Date(endDate as string);
    if (minScore) filters.minScore = parseInt(minScore as string);
    if (maxScore) filters.maxScore = parseInt(maxScore as string);

    const result = await QuizResultService.getQuizResults(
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

export const getUserQuizStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      throw new ApiError(400, "User ID gereklidir");
    }

    const stats = await QuizResultService.getUserQuizStats(userId);

    res.json({
      success: true,
      data: stats,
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
    const { quizId } = req.params;

    if (!quizId) {
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const analytics = await QuizResultService.getQuizAnalytics(quizId);

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};

export const getPerformanceAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { resultId } = req.params;

    if (!resultId) {
      throw new ApiError(400, "Result ID gereklidir");
    }

    const analysis = await QuizResultService.getPerformanceAnalysis(resultId);

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyQuizStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const stats = await QuizResultService.getUserQuizStats(userId);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyQuizResults = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const {
      quiz,
      isPassed,
      startDate,
      endDate,
      minScore,
      maxScore,
      page = 1,
      limit = 10,
    } = req.query;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const filters: QuizResultFilters = {};

    if (quiz) filters.quiz = quiz as string;
    if (isPassed !== undefined) filters.isPassed = isPassed === "true";
    if (startDate) filters.startDate = new Date(startDate as string);
    if (endDate) filters.endDate = new Date(endDate as string);
    if (minScore) filters.minScore = parseInt(minScore as string);
    if (maxScore) filters.maxScore = parseInt(maxScore as string);

    const result = await QuizResultService.getUserQuizResults(
      userId,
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

export const getQuizLeaderboard = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { quizId } = req.params;
    const { limit = 10 } = req.query;

    if (!quizId) {
      throw new ApiError(400, "Quiz ID gereklidir");
    }

    const leaderboard = await QuizResultService.getQuizLeaderboard(
      quizId,
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    next(error);
  }
};
