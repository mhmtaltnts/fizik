import { Schema, model, Document, Types } from "mongoose";

export interface IViewLog extends Document {
  userId?: Types.ObjectId; // Optional for anonymous users
  entityType: "topic" | "lesson" | "quiz";
  entityId: Types.ObjectId;
  userAgent: string;
  ipAddress: string;
  deviceId?: string; // JWT için device/browser fingerprint
  timeSpent: number;
  completed: boolean;
  viewedAt: Date;
}

const viewLogSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    entityType: {
      type: String,
      required: true,
      enum: ["topic", "lesson", "quiz"],
      index: true,
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    userAgent: String,
    ipAddress: String,
    deviceId: String, // JWT session yerine device fingerprint
    timeSpent: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    viewedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

// Compound indexes
viewLogSchema.index({ userId: 1, entityType: 1, entityId: 1 });
viewLogSchema.index({ deviceId: 1, entityType: 1, entityId: 1 });
viewLogSchema.index({ entityType: 1, entityId: 1, viewedAt: -1 });
viewLogSchema.index({ viewedAt: -1 });

// TTL index for data retention (90 days)
viewLogSchema.index(
  { viewedAt: 1 },
  {
    expireAfterSeconds: 90 * 24 * 60 * 60,
  }
);

export default model<IViewLog>("ViewLog", viewLogSchema);
