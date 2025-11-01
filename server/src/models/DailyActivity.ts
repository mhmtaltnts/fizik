import mongoose, { Schema, Document, Types } from "mongoose";

export interface IActivityItem {
  type:
    | "lesson_view"
    | "lesson_complete"
    | "quiz_attempt"
    | "quiz_complete"
    | "review_created";
  resourceType: "lesson" | "quiz" | "topic";
  resourceId: Types.ObjectId;
  duration: number; // dakika
  xpEarned: number;
  metadata?: any;
  timestamp: Date;
}

export interface IDailyActivity extends Document {
  userId: Types.ObjectId;
  date: Date;

  // Aktivite Detayları
  activities: IActivityItem[];

  // Günlük Özet
  summary: {
    totalStudyTime: number; // dakika
    lessonsCompleted: number;
    quizzesCompleted: number;
    totalXP: number;
    streak: number;
    totalViews: number;
    totalEngagements: number;
  };

  // Stats sistemi ile entegrasyon
  statsSynced: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const activityItemSchema = new Schema({
  type: {
    type: String,
    enum: [
      "lesson_view",
      "lesson_complete",
      "quiz_attempt",
      "quiz_complete",
      "review_created",
    ],
    required: true,
  },
  resourceType: {
    type: String,
    enum: ["lesson", "quiz", "topic"],
    required: true,
  },
  resourceId: {
    type: Schema.Types.ObjectId,
    required: true,
    refPath: "activities.resourceType",
  },
  duration: { type: Number, default: 0 },
  xpEarned: { type: Number, default: 0 },
  metadata: Schema.Types.Mixed,
  timestamp: { type: Date, default: Date.now },
});

const dailyActivitySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },

    activities: [activityItemSchema],

    summary: {
      totalStudyTime: { type: Number, default: 0 },
      lessonsCompleted: { type: Number, default: 0 },
      quizzesCompleted: { type: Number, default: 0 },
      totalXP: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      totalViews: { type: Number, default: 0 },
      totalEngagements: { type: Number, default: 0 },
    },

    statsSynced: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast queries
dailyActivitySchema.index({ userId: 1, date: -1 });
dailyActivitySchema.index({ date: 1, "summary.totalXP": -1 });

export default mongoose.model<IDailyActivity>(
  "DailyActivity",
  dailyActivitySchema
);
