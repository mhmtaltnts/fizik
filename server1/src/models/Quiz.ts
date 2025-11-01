// models/Quiz.ts
import mongoose, { Schema, Document, Model, Types } from "mongoose";

// Interfaces for Quiz
export interface IQuizSettings {
  timeLimit?: number;
  questionCount: number;
  passingScore: number;
  maxAttempts: number;
  showCorrectAnswers: boolean;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
}

export interface IQuestionOption {
  text: string;
  isCorrect?: boolean;
  explanation?: string;
}

export interface IVariable {
  symbol: string;
  value?: number;
  unit?: string;
  description?: string;
}

export interface IQuestion {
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
  options?: IQuestionOption[];
  correctAnswer?: any;
  formula?: string;
  variables?: IVariable[];
  explanation?: string;
  hint?: string;
  difficulty: "easy" | "medium" | "hard";
  points: number;
  image?: string;
  diagram?: string;
}

export interface IQuizStats {
  attemptCount: number;
  averageScore: number;
  averageCompletionTime: number;
  successRate: number;
}

export interface IQuiz extends Document {
  title: string;
  description?: string;
  topic?: Types.ObjectId;
  lesson?: Types.ObjectId;
  settings: IQuizSettings;
  questions: IQuestion[];
  difficulty: "easy" | "medium" | "hard";
  xpReward: number;
  stats: IQuizStats;
  isActive: boolean;
  isPublished: boolean;
  createdBy: Types.ObjectId;
  lastUpdatedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// Interfaces for Quiz Result

const QuizSettingsSchema = new Schema<IQuizSettings>({
  timeLimit: { type: Number },
  questionCount: { type: Number, required: true },
  passingScore: { type: Number, default: 60 },
  maxAttempts: { type: Number, default: 3 },
  showCorrectAnswers: { type: Boolean, default: true },
  randomizeQuestions: { type: Boolean, default: true },
  randomizeOptions: { type: Boolean, default: true },
});

const QuestionSchema = new Schema<IQuestion>({
  type: {
    type: String,
    enum: [
      "multiple-choice",
      "multiple-select",
      "true-false",
      "fill-blank",
      "matching",
      "calculation",
      "ordering",
      "essay",
    ],
    required: true,
  },
  question: { type: String, required: true },
  options: [
    {
      text: { type: String, required: true },
      isCorrect: { type: Boolean, default: false },
      explanation: { type: String },
    },
  ],
  correctAnswer: Schema.Types.Mixed,
  formula: { type: String },
  variables: [
    {
      symbol: { type: String },
      value: { type: Number },
      unit: { type: String },
      description: { type: String },
    },
  ],
  explanation: { type: String },
  hint: { type: String },
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    default: "medium",
  },
  points: { type: Number, default: 1 },
  image: { type: String },
  diagram: { type: String },
});

const quizSchema = new Schema<IQuiz>(
  {
    title: { type: String, required: true },
    description: { type: String },

    // İlişkiler
    topic: { type: Schema.Types.ObjectId, ref: "Topic" },
    lesson: { type: Schema.Types.ObjectId, ref: "Lesson" },

    // Quiz Ayarları
    settings: QuizSettingsSchema,

    // Sorular
    questions: [QuestionSchema],

    // Meta Bilgiler
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    xpReward: { type: Number, default: 20 },

    // İstatistikler
    stats: {
      attemptCount: { type: Number, default: 0 },
      averageScore: { type: Number, default: 0 },
      averageCompletionTime: { type: Number, default: 0 },
      successRate: { type: Number, default: 0 },
    },

    // Durum
    isActive: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: false },

    // Yazan Kişi
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lastUpdatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  }
);

// İndeksleri ekliyoruz
quizSchema.index({ topic: 1, isPublished: 1, isActive: 1 });
quizSchema.index({ lesson: 1, isPublished: 1, isActive: 1 });
quizSchema.index({ difficulty: 1, isPublished: 1, isActive: 1 });
quizSchema.index({ createdAt: -1 });
quizSchema.index({ title: "text", description: "text" });

// Model'leri export ediyoruz
const Quiz = mongoose.model<IQuiz>("Quiz", quizSchema);
export default Quiz;
