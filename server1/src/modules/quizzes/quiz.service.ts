import Quiz from "@/models/Quiz";
import { StatsService } from "../stats/stats.service";
import { AchievementService } from "../achievement/achievement.service";
import { Types } from "mongoose";
import {
  CreateQuizDto,
  UpdateQuizDto,
  QuizFilters,
  QuizWithDetails,
  QuizAttempt,
  QuizResult,
  QuizProgress,
} from "./types/quiz.types";

export class QuizService {
  // ==================== QUIZ MANAGEMENT ====================
  static async createQuiz(data: CreateQuizDto, userId: string) {
    // Validate questions
    this.validateQuestions(data.questions);

    const quiz = await Quiz.create({
      ...data,
      createdBy: new Types.ObjectId(userId),
      lastUpdatedBy: new Types.ObjectId(userId),
    });

    // Create initial stats for the quiz
    await StatsService.getStats("quiz", quiz._id.toString());

    return await this.getQuizById(quiz._id.toString());
  }

  static async getQuizById(quizId: string): Promise<QuizWithDetails | null> {
    const quiz = await Quiz.findById(quizId)
      .populate("topic", "title slug")
      .populate("lesson", "title slug")
      .populate("createdBy", "profile.firstName profile.lastName")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName");

    if (!quiz) return null;

    const engagementMetrics = await StatsService.getEngagementMetrics(
      "quiz",
      quizId,
      30
    );

    return {
      ...quiz.toObject(),
      engagementMetrics,
    };
  }

  static async getAllQuizzes(
    filters: QuizFilters = {},
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;
    const query: any = {};

    // Apply filters
    if (filters.topic) {
      if (Array.isArray(filters.topic)) {
        query.topic = {
          $in: filters.topic.map((id) => new Types.ObjectId(id)),
        };
      } else {
        query.topic = new Types.ObjectId(filters.topic);
      }
    }

    if (filters.lesson) {
      if (Array.isArray(filters.lesson)) {
        query.lesson = {
          $in: filters.lesson.map((id) => new Types.ObjectId(id)),
        };
      } else {
        query.lesson = new Types.ObjectId(filters.lesson);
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

    if (filters.hasCalculations) {
      query["questions.type"] = "calculation";
    }

    if (filters.hasEssays) {
      query["questions.type"] = "essay";
    }

    // Text search
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const [quizzes, total] = await Promise.all([
      Quiz.find(query)
        .populate("topic", "title slug")
        .populate("lesson", "title slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Quiz.countDocuments(query),
    ]);

    // Get engagement metrics for each quiz
    const quizzesWithEngagement = await Promise.all(
      quizzes.map(async (quiz: any) => {
        const engagementMetrics = await StatsService.getEngagementMetrics(
          "quiz",
          quiz._id.toString(),
          7
        );

        return {
          ...quiz,
          engagementMetrics,
        };
      })
    );

    return {
      quizzes: quizzesWithEngagement,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async updateQuiz(quizId: string, updateData: UpdateQuizDto) {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      throw new Error("Quiz bulunamadı");
    }

    // Validate questions if they are being updated
    if (updateData.questions) {
      this.validateQuestions(updateData.questions);
    }

    const updatedQuiz = await Quiz.findByIdAndUpdate(
      quizId,
      {
        ...updateData,
        lastUpdatedBy: new Types.ObjectId(updateData.lastUpdatedBy),
      },
      { new: true, runValidators: true }
    )
      .populate("topic", "title slug")
      .populate("lesson", "title slug")
      .populate("lastUpdatedBy", "profile.firstName profile.lastName");

    return updatedQuiz;
  }

  static async deleteQuiz(quizId: string) {
    const quiz = await Quiz.findByIdAndUpdate(
      quizId,
      { isActive: false },
      { new: true }
    );

    if (!quiz) {
      throw new Error("Quiz bulunamadı");
    }

    return quiz;
  }

  static async publishQuiz(quizId: string, userId: string) {
    const quiz = await Quiz.findByIdAndUpdate(
      quizId,
      {
        isPublished: true,
        lastUpdatedBy: new Types.ObjectId(userId),
      },
      { new: true }
    )
      .populate("topic", "title slug")
      .populate("lesson", "title slug");

    if (!quiz) {
      throw new Error("Quiz bulunamadı");
    }

    return quiz;
  }

  static async unpublishQuiz(quizId: string, userId: string) {
    const quiz = await Quiz.findByIdAndUpdate(
      quizId,
      {
        isPublished: false,
        lastUpdatedBy: new Types.ObjectId(userId),
      },
      { new: true }
    )
      .populate("topic", "title slug")
      .populate("lesson", "title slug");

    if (!quiz) {
      throw new Error("Quiz bulunamadı");
    }

    return quiz;
  }

  // ==================== QUIZ ATTEMPTS & RESULTS ====================
  static async startQuizAttempt(quizId: string, userId: string) {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      throw new Error("Quiz bulunamadı");
    }

    // Check if user can attempt quiz
    const canAttempt = await AchievementService.canUserAttemptQuiz(
      userId,
      quizId,
      quiz.settings.maxAttempts
    );

    if (!canAttempt) {
      throw new Error("Maksimum deneme sayısına ulaşıldı");
    }

    // Track view
    await StatsService.trackView({
      entityType: "quiz",
      entityId: quizId,
      req: { user: { id: userId } } as any,
    });

    // Return quiz without correct answers for attempt
    const quizForAttempt = await Quiz.findById(quizId)
      .populate("topic", "title slug")
      .populate("lesson", "title slug")
      .select(
        "-questions.options.isCorrect -questions.correctAnswer -questions.explanation"
      );

    return {
      quiz: quizForAttempt,
      settings: quiz.settings,
      startedAt: new Date(),
    };
  }

  static async submitQuizAttempt(
    attemptData: QuizAttempt
  ): Promise<QuizResult> {
    const { quizId, userId, answers, timeSpent } = attemptData;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      throw new Error("Quiz bulunamadı");
    }

    // Calculate score
    const result = this.calculateScore(quiz.questions, answers);
    const passed = result.percentage >= quiz.settings.passingScore;

    // Record attempt in stats
    await StatsService.recordQuizAttempt({
      quizId,
      req: { user: { id: userId } } as any,
      score: result.percentage,
      passed,
      timeSpent,
    });

    // Update quiz stats
    await this.updateQuizStats(quizId, result.percentage, passed, timeSpent);

    // Award XP and update progress
    const xpEarned = passed ? quiz.xpReward : Math.floor(quiz.xpReward * 0.3);
    await AchievementService.updateUserProgress(userId, {
      xp: xpEarned,
      completedQuiz: new Types.ObjectId(quizId),
    });

    // Check for new achievements
    await AchievementService.checkAndAwardAchievements(userId);

    return {
      attemptId: new Types.ObjectId().toString(),
      quiz: (await this.getQuizById(quizId)) as QuizWithDetails,
      userAnswers: result.questionResults,
      totalScore: result.totalScore,
      maxScore: result.maxScore,
      percentage: result.percentage,
      passed,
      timeSpent,
      xpEarned,
    };
  }

  private static calculateScore(questions: any[], answers: any[]) {
    let totalScore = 0;
    let maxScore = 0;
    const questionResults = [];

    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      const userAnswer = answers.find((a) => a.questionIndex === i);
      maxScore += question.points;

      const isCorrect = this.checkAnswer(question, userAnswer?.answer);
      const pointsEarned = isCorrect ? question.points : 0;
      totalScore += pointsEarned;

      questionResults.push({
        question,
        userAnswer: userAnswer?.answer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        pointsEarned,
        explanation: question.explanation,
      });
    }

    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;

    return {
      totalScore,
      maxScore,
      percentage: Math.round(percentage * 100) / 100,
      questionResults,
    };
  }

  private static checkAnswer(question: any, userAnswer: any): boolean {
    switch (question.type) {
      case "multiple-choice":
        return (
          question.options?.find((opt: any) => opt.isCorrect)?.text ===
          userAnswer
        );

      case "multiple-select":
        const correctOptions = question.options
          ?.filter((opt: any) => opt.isCorrect)
          .map((opt: any) => opt.text)
          .sort();
        const userOptions = (userAnswer || []).sort();
        return JSON.stringify(correctOptions) === JSON.stringify(userOptions);

      case "true-false":
        return question.correctAnswer === userAnswer;

      case "fill-blank":
        return (
          question.correctAnswer?.toLowerCase() === userAnswer?.toLowerCase()
        );

      case "calculation":
        // For calculations, we might need more complex validation
        return Math.abs(question.correctAnswer - userAnswer) < 0.01;

      default:
        return false;
    }
  }

  private static async updateQuizStats(
    quizId: string,
    score: number,
    passed: boolean,
    timeSpent: number
  ) {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return;

    const newAttemptCount = quiz.stats.attemptCount + 1;
    const newAverageScore =
      (quiz.stats.averageScore * quiz.stats.attemptCount + score) /
      newAttemptCount;

    const successCount = Math.round(
      (quiz.stats.successRate / 100) * quiz.stats.attemptCount
    );
    const newSuccessRate =
      ((successCount + (passed ? 1 : 0)) / newAttemptCount) * 100;

    const newAverageTime =
      (quiz.stats.averageCompletionTime * quiz.stats.attemptCount + timeSpent) /
      newAttemptCount;

    await Quiz.findByIdAndUpdate(quizId, {
      "stats.attemptCount": newAttemptCount,
      "stats.averageScore": Math.round(newAverageScore * 10) / 10,
      "stats.successRate": Math.round(newSuccessRate * 10) / 10,
      "stats.averageCompletionTime": Math.round(newAverageTime),
    });
  }

  // ==================== QUIZ PROGRESS ====================
  static async getQuizProgress(
    quizId: string,
    userId: string
  ): Promise<QuizProgress> {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      throw new Error("Quiz bulunamadı");
    }

    const userProgress = await AchievementService.getUserProgress(userId);
    const completed = userProgress.completedQuizzes.some(
      (q: any) => q._id.toString() === quizId
    );

    // This would typically query from a QuizAttempts model
    const currentAttempt = 1; // Placeholder
    const bestScore = 0; // Placeholder

    return {
      completed,
      currentAttempt,
      maxAttempts: quiz.settings.maxAttempts,
      bestScore,
      lastAttempt: new Date(),
      canRetry: currentAttempt < quiz.settings.maxAttempts,
    };
  }

  // ==================== VALIDATION ====================
  private static validateQuestions(questions: any[]) {
    if (!questions || questions.length === 0) {
      throw new Error("En az bir soru gereklidir");
    }

    for (const question of questions) {
      if (!question.type || !question.question) {
        throw new Error("Her sorunun type ve question alanları zorunludur");
      }

      if (question.points <= 0) {
        throw new Error("Soru puanı 0'dan büyük olmalıdır");
      }

      // Validate options for multiple-choice questions
      if (["multiple-choice", "multiple-select"].includes(question.type)) {
        if (!question.options || question.options.length < 2) {
          throw new Error("Çoktan seçmeli sorular en az 2 seçenek gerektirir");
        }

        const correctOptions = question.options.filter(
          (opt: any) => opt.isCorrect
        );
        if (correctOptions.length === 0) {
          throw new Error("En az bir doğru seçenek belirtilmelidir");
        }

        if (question.type === "multiple-choice" && correctOptions.length > 1) {
          throw new Error(
            "Çoktan seçmeli sorularda sadece bir doğru cevap olmalıdır"
          );
        }
      }
    }
  }

  // ==================== ANALYTICS ====================
  static async getQuizAnalytics(quizId: string, days: number = 30) {
    const [timeSeriesData, engagementMetrics] = await Promise.all([
      StatsService.getTimeSeriesData("quiz", quizId, days),
      StatsService.getEngagementMetrics("quiz", quizId, days),
    ]);

    const quiz = await Quiz.findById(quizId)
      .populate("topic", "title")
      .populate("lesson", "title");

    return {
      quiz: {
        title: quiz?.title,
        topic: quiz?.topic,
        lesson: quiz?.lesson,
      },
      timeSeriesData,
      engagementMetrics,
    };
  }

  // ==================== UTILITY METHODS ====================
  static async searchQuizzes(query: string, limit: number = 10) {
    const quizzes = await Quiz.find(
      {
        $text: { $search: query },
        isPublished: true,
        isActive: true,
      },
      { score: { $meta: "textScore" } }
    )
      .populate("topic", "title slug")
      .populate("lesson", "title slug")
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .select("title description topic lesson difficulty stats settings")
      .lean();

    return quizzes;
  }

  static async getPopularQuizzes(limit: number = 10) {
    const popularQuizzes = await StatsService.getPopularContent(
      "quiz",
      limit,
      "week"
    );

    return popularQuizzes.map((stat: any) => ({
      ...stat.entityId.toObject(),
      attemptCount: stat.attemptCount,
      averageScore: stat.averageScore,
      successRate: stat.successRate,
    }));
  }

  static async getQuizzesByTopic(
    topicId: string,
    onlyPublished: boolean = true
  ) {
    const filter: any = { topic: new Types.ObjectId(topicId) };
    if (onlyPublished) {
      filter.isPublished = true;
      filter.isActive = true;
    }

    const quizzes = await Quiz.find(filter)
      .populate("topic", "title slug")
      .populate("lesson", "title slug")
      .sort({ createdAt: -1 })
      .select("title description difficulty stats settings questions");

    return quizzes;
  }

  static async getQuizzesByLesson(
    lessonId: string,
    onlyPublished: boolean = true
  ) {
    const filter: any = { lesson: new Types.ObjectId(lessonId) };
    if (onlyPublished) {
      filter.isPublished = true;
      filter.isActive = true;
    }

    const quizzes = await Quiz.find(filter)
      .populate("topic", "title slug")
      .populate("lesson", "title slug")
      .sort({ createdAt: -1 })
      .select("title description difficulty stats settings");

    return quizzes;
  }
}
