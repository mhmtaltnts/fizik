import { Types } from "mongoose";

export interface Answer {
  questionIndex: number;
  userAnswer: any;
  correctAnswer?: any;
  isCorrect: boolean;
  points: number;
}

export interface Analysis {
  strongAreas: string[];
  weakAreas: string[];
  suggestions: string[];
}

export interface CreateQuizResultDto {
  user: string;
  quiz: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  answers: Answer[];
  startTime: Date;
  endTime: Date;
  isPassed: boolean;
  attemptNumber: number;
  xpEarned?: number;
  analysis?: Analysis;
}

export interface QuizResultWithDetails {
  _id: Types.ObjectId;
  user: {
    _id: Types.ObjectId;
    profile: {
      firstName: string;
      lastName: string;
      avatar?: string;
    };
  };
  quiz: {
    _id: Types.ObjectId;
    title: string;
    description?: string;
    difficulty: "easy" | "medium" | "hard";
    topic?: {
      _id: Types.ObjectId;
      title: string;
      slug: string;
    };
    lesson?: {
      _id: Types.ObjectId;
      title: string;
      slug: string;
    };
  };
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  answers: Answer[];
  startTime: Date;
  endTime: Date;
  isPassed: boolean;
  attemptNumber: number;
  xpEarned: number;
  analysis: Analysis;
  timeSpent: number;
  percentage: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuizResultFilters {
  user?: string;
  quiz?: string;
  topic?: string;
  lesson?: string;
  isPassed?: boolean;
  startDate?: Date;
  endDate?: Date;
  minScore?: number;
  maxScore?: number;
}

export interface UserQuizStats {
  totalAttempts: number;
  passedAttempts: number;
  averageScore: number;
  bestScore: number;
  totalXPEarned: number;
  totalTimeSpent: number;
  successRate: number;
  recentAttempts: QuizResultWithDetails[];
  improvement: number;
}

export interface QuizAnalytics {
  totalAttempts: number;
  averageScore: number;
  passRate: number;
  averageTimeSpent: number;
  difficultyBreakdown: {
    easy: number;
    medium: number;
    hard: number;
  };
  scoreDistribution: Array<{
    range: string;
    count: number;
  }>;
  timeDistribution: Array<{
    range: string;
    count: number;
  }>;
}

export interface PerformanceAnalysis {
  overallPerformance: {
    score: number;
    percentile: number;
    timeSpent: number;
  };
  questionAnalysis: Array<{
    questionIndex: number;
    questionType: string;
    difficulty: string;
    userAnswer: any;
    correctAnswer: any;
    isCorrect: boolean;
    timeSpent: number;
    commonMistake?: boolean;
  }>;
  topicPerformance: Array<{
    topic: string;
    score: number;
    totalQuestions: number;
    correctAnswers: number;
  }>;
  recommendations: string[];
}
