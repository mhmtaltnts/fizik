import { Types } from "mongoose";

export interface QuizSettings {
  timeLimit?: number;
  questionCount: number;
  passingScore: number;
  maxAttempts: number;
  showCorrectAnswers: boolean;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
}

export interface QuestionOption {
  text: string;
  isCorrect?: boolean;
  explanation?: string;
}

export interface Variable {
  symbol: string;
  value?: number;
  unit?: string;
  description?: string;
}

export interface Question {
  type:
    | "multiple-choice"
    | "multiple-select"
    | "true-false"
    | "fill-blank"
    | "matching"
    | "calculation"
    | "ordering"
    | "essay";
  question: string;
  options?: QuestionOption[];
  correctAnswer?: any;
  formula?: string;
  variables?: Variable[];
  explanation?: string;
  hint?: string;
  difficulty: "easy" | "medium" | "hard";
  points: number;
  image?: string;
  diagram?: string;
}

export interface QuizStats {
  attemptCount: number;
  averageScore: number;
  averageCompletionTime: number;
  successRate: number;
}

export interface CreateQuizDto {
  title: string;
  description?: string;
  topic?: string;
  lesson?: string;
  settings: QuizSettings;
  questions: Question[];
  difficulty?: "easy" | "medium" | "hard";
  xpReward?: number;
}

export interface UpdateQuizDto extends Partial<CreateQuizDto> {
  lastUpdatedBy: string;
}

export interface QuizFilters {
  topic?: string | string[];
  lesson?: string | string[];
  difficulty?: string | string[];
  isPublished?: boolean;
  isActive?: boolean;
  search?: string;
  hasCalculations?: boolean;
  hasEssays?: boolean;
}

export interface QuizWithDetails {
  _id: Types.ObjectId;
  title: string;
  description?: string;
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
  settings: QuizSettings;
  questions: Question[];
  difficulty: "easy" | "medium" | "hard";
  xpReward: number;
  stats: QuizStats;
  isActive: boolean;
  isPublished: boolean;
  createdBy: {
    _id: Types.ObjectId;
    profile: {
      firstName: string;
      lastName: string;
    };
  };
  lastUpdatedBy: {
    _id: Types.ObjectId;
    profile: {
      firstName: string;
      lastName: string;
    };
  };
  createdAt: Date;
  updatedAt: Date;
  engagementMetrics?: any;
}

export interface QuizAttempt {
  quizId: string;
  userId: string;
  answers: Array<{
    questionIndex: number;
    answer: any;
    timeSpent: number;
  }>;
  score: number;
  passed: boolean;
  timeSpent: number;
  completedAt: Date;
}

export interface QuizResult {
  attemptId: string;
  quiz: QuizWithDetails;
  userAnswers: Array<{
    question: Question;
    userAnswer: any;
    correctAnswer: any;
    isCorrect: boolean;
    pointsEarned: number;
    explanation?: string;
  }>;
  totalScore: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  timeSpent: number;
  xpEarned: number;
}

export interface QuizProgress {
  completed: boolean;
  currentAttempt: number;
  maxAttempts: number;
  bestScore: number;
  lastAttempt?: Date;
  canRetry: boolean;
  timeRemaining?: number;
}
