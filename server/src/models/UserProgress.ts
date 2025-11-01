import { model, Schema, Types } from "mongoose";

export interface IUserProgress {
  user: Types.ObjectId;
  totalXP: number;
  level: number;
  completedLessons: Types.ObjectId[];
  completedQuizzes: Types.ObjectId[];
  achievements: Types.ObjectId[];
  streak: number;
  lastActivityDate: Date;
}

const UserProgressSchema = new Schema<IUserProgress>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  totalXP: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  completedLessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
  completedQuizzes: [{ type: Schema.Types.ObjectId, ref: "Quiz" }],
  streak: { type: Number, default: 0 },
  lastActivityDate: { type: Date, default: Date.now },
});

UserProgressSchema.methods.canAttemptQuiz = function (
  this: IUserProgress,
  quizId: Types.ObjectId,
  maxAttempts: number
): boolean {
  const quizAttempts = this.completedQuizzes.filter(
    (id: Types.ObjectId) => id.toString() === quizId.toString()
  ).length;
  return quizAttempts < maxAttempts;
};

export const UserProgress = model<IUserProgress>(
  "UserProgress",
  UserProgressSchema
);
