import { model, Schema, Types } from "mongoose";

export interface IAnswer {
  questionIndex: number;
  userAnswer: any;
  correctAnswer?: any;
  isCorrect: boolean;
  points: number;
}

export interface IAnalysis {
  strongAreas: string[];
  weakAreas: string[];
  suggestions: string[];
}
export interface IQuizResult extends Document {
  user: Types.ObjectId;
  quiz: Types.ObjectId;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  answers: IAnswer[];
  startTime: Date;
  endTime: Date;
  isPassed: boolean;
  attemptNumber: number;
  xpEarned: number;
  analysis: IAnalysis;
  createdAt: Date;
  updatedAt: Date;
}

const AnswerSchema = new Schema<IAnswer>({
  questionIndex: { type: Number, required: true },
  userAnswer: Schema.Types.Mixed,
  correctAnswer: Schema.Types.Mixed,
  isCorrect: { type: Boolean, required: true },
  points: { type: Number, default: 0 },
});

const AnalysisSchema = new Schema<IAnalysis>({
  strongAreas: [{ type: String }],
  weakAreas: [{ type: String }],
  suggestions: [{ type: String }],
});

const QuizResultSchema = new Schema<IQuizResult>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    quiz: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    correctAnswers: { type: Number, required: true },
    answers: [AnswerSchema],
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    isPassed: { type: Boolean, required: true },
    attemptNumber: { type: Number, required: true },
    xpEarned: { type: Number, default: 0 },
    analysis: AnalysisSchema,
  },
  {
    timestamps: true,
  }
);

QuizResultSchema.index({ user: 1, quiz: 1, createdAt: -1 });
QuizResultSchema.index({ quiz: 1, score: -1 });
QuizResultSchema.index({ user: 1, isPassed: 1 });

export const QuizResult = model<IQuizResult>("QuizResult", QuizResultSchema);
