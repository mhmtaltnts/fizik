import { QuizResult } from "@/models/QuizResult";
import Quiz from "@/models/Quiz";
import Topic from "@/models/Topic";
import Lesson from "@/models/Lesson";
import { StatsService } from "../stats/stats.service";
import { AchievementService } from "../achievement/achievement.service";
import { Types } from "mongoose";
import {
  CreateQuizResultDto,
  QuizResultWithDetails,
  QuizResultFilters,
  UserQuizStats,
  QuizAnalytics,
  PerformanceAnalysis,
} from "./types/quiz-result.types";

export class QuizResultService {
  // ==================== QUIZ RESULT MANAGEMENT ====================
  static async createQuizResult(data: CreateQuizResultDto) {
    const quizResult = await QuizResult.create(data);

    // Update quiz stats
    await this.updateQuizStats(
      data.quiz,
      data.score,
      data.isPassed,
      data.startTime,
      data.endTime
    );

    // Update user progress with XP
    if (data.xpEarned && data.xpEarned > 0) {
      await AchievementService.updateUserProgress(data.user, {
        xp: data.xpEarned,
        completedQuiz: new Types.ObjectId(data.quiz),
      });
    }

    return await this.getQuizResultById(quizResult._id.toString());
  }

  static async getQuizResultById(
    resultId: string
  ): Promise<QuizResultWithDetails | null> {
    const result = await QuizResult.findById(resultId)
      .populate("user", "profile.firstName profile.lastName profile.avatar")
      .populate({
        path: "quiz",
        populate: [
          { path: "topic", select: "title slug" },
          { path: "lesson", select: "title slug" },
        ],
      });

    if (!result) return null;

    const timeSpent = Math.round(
      (result.endTime.getTime() - result.startTime.getTime()) / 1000
    );
    const percentage = (result.score / result.totalQuestions) * 100;

    return {
      ...result.toObject(),
      timeSpent,
      percentage: Math.round(percentage * 100) / 100,
    };
  }

  static async getUserQuizResults(
    userId: string,
    filters: QuizResultFilters = {},
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;
    const query: any = { user: new Types.ObjectId(userId) };

    // Apply filters
    if (filters.quiz) {
      query.quiz = new Types.ObjectId(filters.quiz);
    }

    if (filters.isPassed !== undefined) {
      query.isPassed = filters.isPassed;
    }

    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) query.createdAt.$gte = filters.startDate;
      if (filters.endDate) query.createdAt.$lte = filters.endDate;
    }

    if (filters.minScore !== undefined || filters.maxScore !== undefined) {
      query.score = {};
      if (filters.minScore !== undefined) query.score.$gte = filters.minScore;
      if (filters.maxScore !== undefined) query.score.$lte = filters.maxScore;
    }

    const [results, total] = await Promise.all([
      QuizResult.find(query)
        .populate("user", "profile.firstName profile.lastName profile.avatar")
        .populate({
          path: "quiz",
          populate: [
            { path: "topic", select: "title slug" },
            { path: "lesson", select: "title slug" },
          ],
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      QuizResult.countDocuments(query),
    ]);

    // Calculate additional metrics
    const resultsWithMetrics = results.map((result: any) => {
      const timeSpent = Math.round(
        (new Date(result.endTime).getTime() -
          new Date(result.startTime).getTime()) /
          1000
      );
      const percentage = (result.score / result.totalQuestions) * 100;

      return {
        ...result,
        timeSpent,
        percentage: Math.round(percentage * 100) / 100,
      };
    });

    return {
      results: resultsWithMetrics,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async getQuizResults(
    filters: QuizResultFilters = {},
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;
    const query: any = {};

    // Apply filters
    if (filters.user) {
      query.user = new Types.ObjectId(filters.user);
    }

    if (filters.quiz) {
      query.quiz = new Types.ObjectId(filters.quiz);
    }

    if (filters.topic) {
      const quizzes = await Quiz.find({
        topic: new Types.ObjectId(filters.topic),
      });
      query.quiz = { $in: quizzes.map((q) => q._id) };
    }

    if (filters.lesson) {
      const quizzes = await Quiz.find({
        lesson: new Types.ObjectId(filters.lesson),
      });
      query.quiz = { $in: quizzes.map((q) => q._id) };
    }

    if (filters.isPassed !== undefined) {
      query.isPassed = filters.isPassed;
    }

    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) query.createdAt.$gte = filters.startDate;
      if (filters.endDate) query.createdAt.$lte = filters.endDate;
    }

    if (filters.minScore !== undefined || filters.maxScore !== undefined) {
      query.score = {};
      if (filters.minScore !== undefined) query.score.$gte = filters.minScore;
      if (filters.maxScore !== undefined) query.score.$lte = filters.maxScore;
    }

    const [results, total] = await Promise.all([
      QuizResult.find(query)
        .populate("user", "profile.firstName profile.lastName profile.avatar")
        .populate({
          path: "quiz",
          populate: [
            { path: "topic", select: "title slug" },
            { path: "lesson", select: "title slug" },
          ],
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      QuizResult.countDocuments(query),
    ]);

    const resultsWithMetrics = results.map((result: any) => {
      const timeSpent = Math.round(
        (new Date(result.endTime).getTime() -
          new Date(result.startTime).getTime()) /
          1000
      );
      const percentage = (result.score / result.totalQuestions) * 100;

      return {
        ...result,
        timeSpent,
        percentage: Math.round(percentage * 100) / 100,
      };
    });

    return {
      results: resultsWithMetrics,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // ==================== USER STATISTICS ====================
  static async getUserQuizStats(userId: string): Promise<UserQuizStats> {
    const results = await QuizResult.find({ user: new Types.ObjectId(userId) })
      .populate("quiz")
      .sort({ createdAt: -1 })
      .limit(20);

    if (results.length === 0) {
      return {
        totalAttempts: 0,
        passedAttempts: 0,
        averageScore: 0,
        bestScore: 0,
        totalXPEarned: 0,
        totalTimeSpent: 0,
        successRate: 0,
        recentAttempts: [],
        improvement: 0,
      };
    }

    const totalAttempts = results.length;
    const passedAttempts = results.filter((r) => r.isPassed).length;
    const averageScore =
      results.reduce((sum, r) => sum + r.score, 0) / totalAttempts;
    const bestScore = Math.max(...results.map((r) => r.score));
    const totalXPEarned = results.reduce((sum, r) => sum + r.xpEarned, 0);
    const totalTimeSpent = results.reduce((sum, r) => {
      const time = Math.round(
        (r.endTime.getTime() - r.startTime.getTime()) / 1000
      );
      return sum + time;
    }, 0);
    const successRate = (passedAttempts / totalAttempts) * 100;

    // Calculate improvement (compare last 5 attempts with previous 5)
    const recent = results.slice(0, 5);
    const previous = results.slice(5, 10);

    const recentAvg =
      recent.length > 0
        ? recent.reduce((sum, r) => sum + r.score, 0) / recent.length
        : 0;
    const previousAvg =
      previous.length > 0
        ? previous.reduce((sum, r) => sum + r.score, 0) / previous.length
        : 0;

    const improvement =
      previousAvg > 0 ? ((recentAvg - previousAvg) / previousAvg) * 100 : 0;

    // Get recent attempts with details
    const recentAttempts = await Promise.all(
      recent.map(async (result) => {
        const detailedResult = await this.getQuizResultById(
          result._id.toString()
        );
        return detailedResult!;
      })
    );

    return {
      totalAttempts,
      passedAttempts,
      averageScore: Math.round(averageScore * 100) / 100,
      bestScore,
      totalXPEarned,
      totalTimeSpent,
      successRate: Math.round(successRate * 100) / 100,
      recentAttempts,
      improvement: Math.round(improvement * 100) / 100,
    };
  }

  static async getQuizAnalytics(quizId: string): Promise<QuizAnalytics> {
    const results = await QuizResult.find({ quiz: new Types.ObjectId(quizId) });

    if (results.length === 0) {
      return {
        totalAttempts: 0,
        averageScore: 0,
        passRate: 0,
        averageTimeSpent: 0,
        difficultyBreakdown: { easy: 0, medium: 0, hard: 0 },
        scoreDistribution: [],
        timeDistribution: [],
      };
    }

    const totalAttempts = results.length;
    const passedAttempts = results.filter((r) => r.isPassed).length;
    const averageScore =
      results.reduce((sum, r) => sum + r.score, 0) / totalAttempts;
    const passRate = (passedAttempts / totalAttempts) * 100;

    const totalTimeSpent = results.reduce((sum, r) => {
      const time = Math.round(
        (r.endTime.getTime() - r.startTime.getTime()) / 1000
      );
      return sum + time;
    }, 0);
    const averageTimeSpent = totalTimeSpent / totalAttempts;

    // Get quiz difficulty
    const quiz = await Quiz.findById(quizId);
    const difficultyBreakdown = {
      easy: quiz?.difficulty === "easy" ? totalAttempts : 0,
      medium: quiz?.difficulty === "medium" ? totalAttempts : 0,
      hard: quiz?.difficulty === "hard" ? totalAttempts : 0,
    };

    // Score distribution
    const scoreRanges = ["0-20", "21-40", "41-60", "61-80", "81-100"];
    const scoreDistribution = scoreRanges.map((range) => {
      const [min, max] = range.split("-").map(Number);
      const count = results.filter((r) => {
        const percentage = (r.score / r.totalQuestions) * 100;
        return percentage >= min && percentage <= max;
      }).length;
      return { range, count };
    });

    // Time distribution
    const timeRanges = ["0-30", "31-60", "61-120", "121-300", "300+"];
    const timeDistribution = timeRanges.map((range) => {
      let count = 0;
      if (range === "300+") {
        count = results.filter((r) => {
          const time = Math.round(
            (r.endTime.getTime() - r.startTime.getTime()) / 1000
          );
          return time > 300;
        }).length;
      } else {
        const [min, max] = range.split("-").map(Number);
        count = results.filter((r) => {
          const time = Math.round(
            (r.endTime.getTime() - r.startTime.getTime()) / 1000
          );
          return time >= min && time <= max;
        }).length;
      }
      return { range, count };
    });

    return {
      totalAttempts,
      averageScore: Math.round(averageScore * 100) / 100,
      passRate: Math.round(passRate * 100) / 100,
      averageTimeSpent: Math.round(averageTimeSpent),
      difficultyBreakdown,
      scoreDistribution,
      timeDistribution,
    };
  }

  // ==================== PERFORMANCE ANALYSIS ====================
  static async getPerformanceAnalysis(
    resultId: string
  ): Promise<PerformanceAnalysis> {
    const result = await this.getQuizResultById(resultId);
    if (!result) {
      throw new Error("Quiz sonucu bulunamadı");
    }

    // Get all results for this quiz to calculate percentile
    const allResults = await QuizResult.find({ quiz: result.quiz._id });
    const userScore = result.score;
    const betterScores = allResults.filter((r) => r.score > userScore).length;
    const percentile = (betterScores / allResults.length) * 100;

    // Question analysis
    const questionAnalysis = result.answers.map((answer, index) => {
      const timeSpent = Math.round(
        (new Date(result.endTime).getTime() -
          new Date(result.startTime).getTime()) /
          1000 /
          result.answers.length
      );

      return {
        questionIndex: index,
        questionType: this.getQuestionType(answer),
        difficulty: this.getQuestionDifficulty(answer, result.quiz),
        userAnswer: answer.userAnswer,
        correctAnswer: answer.correctAnswer,
        isCorrect: answer.isCorrect,
        timeSpent,
        commonMistake: this.isCommonMistake(answer, allResults, index),
      };
    });

    // Topic performance (if quiz has topics)
    const topicPerformance = await this.calculateTopicPerformance(result);

    // Recommendations
    const recommendations = this.generateRecommendations(
      result,
      questionAnalysis
    );

    return {
      overallPerformance: {
        score: result.score,
        percentile: Math.round(percentile * 100) / 100,
        timeSpent: result.timeSpent,
      },
      questionAnalysis,
      topicPerformance,
      recommendations,
    };
  }

  // ==================== PRIVATE METHODS ====================
  private static async updateQuizStats(
    quizId: string,
    score: number,
    isPassed: boolean,
    startTime: Date,
    endTime: Date
  ) {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return;

    const timeSpent = Math.round(
      (endTime.getTime() - startTime.getTime()) / 1000
    );

    // Update quiz stats
    const newAttemptCount = quiz.stats.attemptCount + 1;
    const newAverageScore =
      (quiz.stats.averageScore * quiz.stats.attemptCount + score) /
      newAttemptCount;

    const successCount = Math.round(
      (quiz.stats.successRate / 100) * quiz.stats.attemptCount
    );
    const newSuccessRate =
      ((successCount + (isPassed ? 1 : 0)) / newAttemptCount) * 100;

    const newAverageTime =
      (quiz.stats.averageCompletionTime * quiz.stats.attemptCount + timeSpent) /
      newAttemptCount;

    await Quiz.findByIdAndUpdate(quizId, {
      "stats.attemptCount": newAttemptCount,
      "stats.averageScore": Math.round(newAverageScore * 10) / 10,
      "stats.successRate": Math.round(newSuccessRate * 10) / 10,
      "stats.averageCompletionTime": Math.round(newAverageTime),
    });

    // Record in stats service
    await StatsService.recordQuizAttempt({
      quizId,
      req: { user: { id: quizId } } as any, // This would need actual user ID
      score,
      passed: isPassed,
      timeSpent,
    });
  }

  private static getQuestionType(answer: any): string {
    // This would need more sophisticated logic based on actual question data
    if (Array.isArray(answer.userAnswer)) return "multiple-select";
    if (typeof answer.userAnswer === "boolean") return "true-false";
    if (typeof answer.userAnswer === "number") return "calculation";
    return "multiple-choice";
  }

  private static getQuestionDifficulty(answer: any, quiz: any): string {
    // This would need actual question difficulty data
    return quiz.difficulty || "medium";
  }

  private static isCommonMistake(
    answer: any,
    allResults: any[],
    questionIndex: number
  ): boolean {
    if (answer.isCorrect) return false;

    const incorrectCount = allResults.filter(
      (result) =>
        result.answers[questionIndex] &&
        !result.answers[questionIndex].isCorrect
    ).length;

    return incorrectCount > allResults.length * 0.3; // If 30%+ got it wrong
  }

  private static async calculateTopicPerformance(result: any) {
    // This would need topic information from questions
    // Simplified implementation
    return [
      {
        topic: "General",
        score: result.score,
        totalQuestions: result.totalQuestions,
        correctAnswers: result.correctAnswers,
      },
    ];
  }

  private static generateRecommendations(
    result: any,
    questionAnalysis: any[]
  ): string[] {
    const recommendations: string[] = [];

    const incorrectQuestions = questionAnalysis.filter((q) => !q.isCorrect);
    const timePerQuestion = result.timeSpent / result.totalQuestions;

    if (result.percentage < 60) {
      recommendations.push(
        "Temel konuları tekrar gözden geçirmen faydalı olabilir"
      );
    }

    if (incorrectQuestions.length > result.totalQuestions * 0.5) {
      recommendations.push(
        "Benzer sorular üzerinde daha fazla pratik yapmalısın"
      );
    }

    if (timePerQuestion > 60) {
      recommendations.push(
        "Soru çözme hızını artırmak için zaman yönetimi çalışmalısın"
      );
    }

    if (result.percentage >= 80) {
      recommendations.push(
        "Mükemmel! Zorlu sorulara odaklanarak seviyeni daha da geliştirebilirsin"
      );
    }

    return recommendations;
  }

  // ==================== LEADERBOARD ====================
  static async getQuizLeaderboard(quizId: string, limit: number = 10) {
    const leaderboard = await QuizResult.aggregate([
      { $match: { quiz: new Types.ObjectId(quizId) } },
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
          user: {
            _id: "$user._id",
            name: {
              $concat: [
                "$user.profile.firstName",
                " ",
                "$user.profile.lastName",
              ],
            },
            avatar: "$user.profile.avatar",
          },
          score: 1,
          totalQuestions: 1,
          percentage: {
            $multiply: [{ $divide: ["$score", "$totalQuestions"] }, 100],
          },
          timeSpent: { $subtract: ["$endTime", "$startTime"] },
          isPassed: 1,
          attemptNumber: 1,
          createdAt: 1,
        },
      },
      { $sort: { percentage: -1, timeSpent: 1 } },
      { $limit: limit },
    ]);

    return leaderboard.map((entry, index) => ({
      rank: index + 1,
      ...entry,
      percentage: Math.round(entry.percentage * 100) / 100,
      timeSpent: Math.round(entry.timeSpent / 1000),
    }));
  }
}
