// types/quiz.ts
export interface Quiz {
  _id: string;
  title: string;
  description?: string;
  topic?: string;
  lesson?: string;
  questions: Question[];
  settings: QuizSettings;
  difficulty: "easy" | "medium" | "hard";
  isPublished: boolean;
  isActive: boolean;
  xpReward: number;
  stats: QuizStats;
  createdBy: string;
  lastUpdatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  _id?: string;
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
  options?: Option[];
  correctAnswer: any;
  explanation?: string;
  points: number;
  difficulty: "easy" | "medium" | "hard";
  hint?: string;
  image?: string;
  diagram?: string;
  formula?: string;
  variables?: Variable[];
}

export interface Option {
  _id?: string;
  text: string;
  value: string;
}

export interface Variable {
  name: string;
  min: number;
  max: number;
  step: number;
}

export interface QuizSettings {
  timeLimit: number;
  questionCount: number;
  passingScore: number;
  maxAttempts: number;
  showCorrectAnswers: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}

export interface QuizStats {
  attemptCount: number;
  averageScore: number;
  averageCompletionTime: number;
  successRate: number;
}

export interface QuizFiltersType {
  search?: string;
  topicId?: string;
  lessonId?: string;
  difficulty?: string;
  isPublished?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: string;
}

// Add a more specific type for the form state
export interface QuizFiltersState {
  search: string;
  topicId: string;
  lessonId: string;
  difficulty: string;
  isPublished?: boolean;
  sortBy: string;
  sortOrder: string;
}

// types/quiz.ts - Mevcut type'lara ekle
export interface Question {
  _id?: string;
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
  options?: Option[];
  correctAnswer: any;
  explanation?: string;
  points: number;
  difficulty: "easy" | "medium" | "hard";
  hint?: string;
  image?: string;
  diagram?: string;
  formula?: string;
  variables?: Variable[];
  order?: number;
}

export interface Option {
  _id?: string;
  text: string;
  value: string;
  isCorrect?: boolean;
}

export interface Variable {
  name: string;
  min: number;
  max: number;
  step: number;
}

export interface QuestionFormData {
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
  options?: Option[];
  correctAnswer: any;
  explanation: string;
  points: number;
  difficulty: "easy" | "medium" | "hard";
  hint: string;
}

// Zod schema ile uyumlu type
export type QuestionFormValues = {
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
  options?: Option[];
  correctAnswer: any;
  explanation: string;
  points: number;
  difficulty: "easy" | "medium" | "hard";
  hint: string;
};
