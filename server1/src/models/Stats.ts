import { Schema, model, Document, Types } from "mongoose";

export interface IStats extends Document {
  entityType: "topic" | "lesson" | "quiz";
  entityId: Types.ObjectId;

  // Common
  viewCount: number;
  uniqueViewers: number;

  // Lesson-specific
  completionCount: number;
  averageRating: number;
  totalRatings: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };

  // Quiz-specific
  attemptCount: number;
  averageScore: number;
  successRate: number;
  averageTimeSpent: number; // seconds

  // Topic-specific
  totalLessons: number;
  totalQuizzes: number;
  totalCompletions: number;

  // Engagement metrics
  lastUpdated: Date;
  popularityScore: number;

  createdAt: Date;
  updatedAt: Date;
  // Methods
  calculatePopularityScore(): number;
}

const statsSchema = new Schema<IStats>(
  {
    entityType: {
      type: String,
      required: true,
      enum: ["topic", "lesson", "quiz"],
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "entityType",
    },

    // Common
    viewCount: { type: Number, default: 0 },
    uniqueViewers: { type: Number, default: 0 },

    // Lesson stats
    completionCount: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 },
    ratingDistribution: {
      1: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      5: { type: Number, default: 0 },
    },

    // Quiz stats
    attemptCount: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0, min: 0, max: 100 },
    successRate: { type: Number, default: 0, min: 0, max: 100 },
    averageTimeSpent: { type: Number, default: 0 }, // seconds

    // Topic stats
    totalLessons: { type: Number, default: 0 },
    totalQuizzes: { type: Number, default: 0 },
    totalCompletions: { type: Number, default: 0 },

    // Engagement
    popularityScore: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

// Indexes
statsSchema.index({ entityType: 1, entityId: 1 }, { unique: true });
statsSchema.index({ entityType: 1, popularityScore: -1 });
statsSchema.index({ entityType: 1, viewCount: -1 });
statsSchema.index({ entityType: 1, averageRating: -1 });
statsSchema.index({ "ratingDistribution.5": -1 });
statsSchema.index({ updatedAt: -1 });

// Virtual for completion rate (lessons)
statsSchema.virtual("completionRate").get(function (this: IStats) {
  if (this.entityType === "lesson" && this.viewCount > 0) {
    return (this.completionCount / this.viewCount) * 100;
  }
  return 0;
});

// Pre-save middleware to calculate popularity score
statsSchema.pre("save", function (next) {
  if (this.isModified()) {
    this.popularityScore = this.calculatePopularityScore();
    this.lastUpdated = new Date();
  }
  next();
});

// Method to calculate popularity score
statsSchema.methods.calculatePopularityScore = function (): number {
  let score = 0;

  switch (this.entityType) {
    case "lesson":
      score =
        this.viewCount * 0.3 +
        this.completionCount * 0.4 +
        this.averageRating * 20 +
        this.totalRatings * 0.1;
      break;
    case "quiz":
      score =
        this.viewCount * 0.2 +
        this.attemptCount * 0.3 +
        this.averageScore * 0.3 +
        this.successRate * 0.2;
      break;
    case "topic":
      score = this.viewCount * 0.4 + this.totalCompletions * 0.6;
      break;
  }

  return Math.round(score * 100) / 100;
};

export default model<IStats>("Stats", statsSchema);
