import { Schema, model, Document, Types } from "mongoose";

export interface IEngagement extends Document {
  userId: Types.ObjectId;
  entityType: "topic" | "lesson" | "quiz";
  entityId: Types.ObjectId;
  action: "view" | "complete" | "attempt" | "review" | "share";
  metadata: any;
  sessionId: string;
  engagedAt: Date;
}

const engagementSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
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
    action: {
      type: String,
      required: true,
      enum: ["view", "complete", "attempt", "review", "share"],
    },
    metadata: Schema.Types.Mixed,
    sessionId: String,
    engagedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

// Indexes
engagementSchema.index({ userId: 1, entityType: 1, action: 1 });
engagementSchema.index({ entityType: 1, entityId: 1, action: 1 });
engagementSchema.index({ engagedAt: -1 });
engagementSchema.index({ sessionId: 1 });

export default model<IEngagement>("Engagement", engagementSchema);
