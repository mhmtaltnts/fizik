// Belirli quiz'in sonuçlarını getir
import { Request, Response } from "express";
import { validationResult } from "express-validator";
import { QuizResult } from "../models/QuizResult";
import { Quiz, IQuestion } from "../models/Quiz";
import { AuthenticatedRequest } from "../types/auth";
import { Types } from "mongoose";

interface GetQuizResultsRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
  query: {
    page?: string;
    limit?: string;
    userId?: string;
  };
}

interface GetUserQuizAttemptsRequest extends AuthenticatedRequest {
  params: {
    userId: string;
  };
  query: {
    page?: string;
    limit?: string;
  };
}

interface SubmitQuizAttemptRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
  body: {
    answers: Array<{
      answer: any;
    }>;
    startTime: string;
    endTime: string;
  };
}

export const getQuizResults = async (
  req: GetQuizResultsRequest,
  res: Response
): Promise<void> => {
  try {
    const { page = "1", limit = "10", userId } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const filter: any = { quiz: new Types.ObjectId(req.params.id) };
    if (userId) filter.user = new Types.ObjectId(userId);

    const results = await QuizResult.find(filter)
      .populate("user", "profile.firstName profile.lastName email")
      .populate("quiz", "title")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await QuizResult.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: results,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get quiz results error:", error);
    res.status(500).json({
      success: false,
      message: "Quiz sonuçları getirilirken server hatası oluştu",
    });
  }
};

// Kullanıcının quiz denemelerini getir
export const getUserQuizAttempts = async (
  req: GetUserQuizAttemptsRequest,
  res: Response
): Promise<void> => {
  try {
    const { page = "1", limit = "10" } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const results = await QuizResult.find({
      user: new Types.ObjectId(req.params.userId),
    })
      .populate("quiz", "title description difficulty")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await QuizResult.countDocuments({
      user: new Types.ObjectId(req.params.userId),
    });

    res.status(200).json({
      success: true,
      data: results,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get user quiz attempts error:", error);
    res.status(500).json({
      success: false,
      message: "Kullanıcı quiz denemeleri getirilirken server hatası oluştu",
    });
  }
};

// Quiz denemesi gönder
export const submitQuizAttempt = async (
  req: SubmitQuizAttemptRequest,
  res: Response
): Promise<void> => {
  try {
    const { answers, startTime, endTime } = req.body;
    const quizId = req.params.id;

    // String ID'yi ObjectId'ye çevir
    const userId = new Types.ObjectId(req.user!.id);

    // Quiz'i getir
    const quiz = await Quiz.findById(quizId);
    if (!quiz || !quiz.isActive || !quiz.isPublished) {
      res.status(404).json({
        success: false,
        message: "Quiz bulunamadı veya mevcut değil",
      });
      return;
    }

    // Sonuçları hesapla
    let correctAnswers = 0;
    const detailedAnswers: any[] = [];
    let totalPoints = 0;
    let earnedPoints = 0;

    answers.forEach((userAnswer, index) => {
      const question = quiz.questions[index];
      if (!question) return;

      const isCorrect = checkAnswer(question, userAnswer.answer);

      if (isCorrect) {
        correctAnswers++;
        earnedPoints += question.points || 1;
      }

      totalPoints += question.points || 1;

      detailedAnswers.push({
        questionIndex: index,
        userAnswer: userAnswer.answer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        points: isCorrect ? question.points || 1 : 0,
      });
    });

    const score =
      totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const isPassed = score >= quiz.settings.passingScore;

    // XP hesapla
    const xpEarned = isPassed
      ? quiz.xpReward
      : Math.round(quiz.xpReward * (score / 100));

    // Deneme numarasını hesapla
    const attemptCount = await QuizResult.countDocuments({
      user: userId,
      quiz: new Types.ObjectId(quizId),
    });
    const attemptNumber = attemptCount + 1;

    // Maksimum deneme sayısını kontrol et
    if (
      quiz.settings.maxAttempts > 0 &&
      attemptNumber > quiz.settings.maxAttempts
    ) {
      res.status(400).json({
        success: false,
        message: "Bu quiz için maksimum deneme sayısına ulaştınız",
      });
      return;
    }

    // Sonucu kaydet
    const quizResult = new QuizResult({
      user: userId,
      quiz: new Types.ObjectId(quizId),
      score,
      totalQuestions: quiz.questions.length,
      correctAnswers,
      answers: detailedAnswers,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      isPassed,
      attemptNumber,
      xpEarned,
      analysis: generateAnalysis(detailedAnswers, quiz.questions),
    });

    await quizResult.save();

    // Quiz istatistiklerini güncelle
    await updateQuizStats(quizId, score, quizResult.totalTime);

    res.status(201).json({
      success: true,
      message: "Quiz denemesi başarıyla gönderildi",
      data: {
        result: quizResult,
        showCorrectAnswers: quiz.settings.showCorrectAnswers,
      },
    });
  } catch (error) {
    console.error("Submit quiz attempt error:", error);
    res.status(500).json({
      success: false,
      message: "Quiz denemesi gönderilirken server hatası oluştu",
    });
  }
};

// Cevap kontrol fonksiyonu (değişmedi)
const checkAnswer = (question: IQuestion, userAnswer: any): boolean => {
  switch (question.type) {
    case "multiple-choice":
    case "true-false":
      return userAnswer === question.correctAnswer;

    case "multiple-select":
      if (Array.isArray(userAnswer) && Array.isArray(question.correctAnswer)) {
        return (
          JSON.stringify(userAnswer.sort()) ===
          JSON.stringify(question.correctAnswer.sort())
        );
      }
      return false;

    case "fill-blank":
      return (
        userAnswer.toString().toLowerCase().trim() ===
        question.correctAnswer?.toString().toLowerCase().trim()
      );

    case "matching":
      if (Array.isArray(question.correctAnswer) && Array.isArray(userAnswer)) {
        return (
          JSON.stringify(userAnswer.sort()) ===
          JSON.stringify(question.correctAnswer.sort())
        );
      }
      return false;

    case "calculation":
      const userNum = parseFloat(userAnswer);
      const correctNum = parseFloat(question.correctAnswer as string);
      return (
        !isNaN(userNum) &&
        !isNaN(correctNum) &&
        Math.abs(userNum - correctNum) < 0.01
      );

    case "ordering":
      if (Array.isArray(userAnswer) && Array.isArray(question.correctAnswer)) {
        return (
          JSON.stringify(userAnswer) === JSON.stringify(question.correctAnswer)
        );
      }
      return false;

    case "essay":
      return false;

    default:
      return false;
  }
};

// Analiz oluştur (değişmedi)
const generateAnalysis = (answers: any[], questions: IQuestion[]): any => {
  const analysis = {
    strongAreas: [] as string[],
    weakAreas: [] as string[],
    suggestions: [] as string[],
  };

  const typeStats: { [key: string]: { total: number; correct: number } } = {};
  const difficultyStats: { [key: string]: { total: number; correct: number } } =
    {};

  answers.forEach((answer, index) => {
    const question = questions[index];
    if (!question) return;

    const type = question.type;
    const difficulty = question.difficulty || "medium";

    if (!typeStats[type]) {
      typeStats[type] = { total: 0, correct: 0 };
    }
    if (!difficultyStats[difficulty]) {
      difficultyStats[difficulty] = { total: 0, correct: 0 };
    }

    typeStats[type].total++;
    difficultyStats[difficulty].total++;

    if (answer.isCorrect) {
      typeStats[type].correct++;
      difficultyStats[difficulty].correct++;
    }
  });

  for (const [type, stats] of Object.entries(typeStats)) {
    const accuracy = stats.correct / stats.total;
    if (accuracy < 0.6) {
      analysis.weakAreas.push(`${type} soruları`);
      analysis.suggestions.push(`${type} sorularında daha fazla pratik yapın`);
    } else if (accuracy > 0.8) {
      analysis.strongAreas.push(`${type} soruları`);
    }
  }

  for (const [difficulty, stats] of Object.entries(difficultyStats)) {
    const accuracy = stats.correct / stats.total;
    if (accuracy < 0.5) {
      analysis.suggestions.push(
        `${difficulty} zorluk seviyesindeki konulara odaklanın`
      );
    }
  }

  return analysis;
};

// Quiz istatistiklerini güncelle
const updateQuizStats = async (
  quizId: string,
  score: number,
  totalTime: number
): Promise<void> => {
  try {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return;

    const currentAttemptCount = quiz.stats.attemptCount || 0;
    const newAttemptCount = currentAttemptCount + 1;

    quiz.stats.attemptCount = newAttemptCount;
    quiz.stats.averageScore =
      ((quiz.stats.averageScore || 0) * currentAttemptCount + score) /
      newAttemptCount;
    quiz.stats.averageCompletionTime =
      ((quiz.stats.averageCompletionTime || 0) * currentAttemptCount +
        totalTime) /
      newAttemptCount;

    const isPassed = score >= quiz.settings.passingScore;
    quiz.stats.successRate =
      ((quiz.stats.successRate || 0) * currentAttemptCount +
        (isPassed ? 100 : 0)) /
      newAttemptCount;

    await quiz.save();
  } catch (error) {
    console.error("Update quiz stats error:", error);
  }
};
