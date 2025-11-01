import { model, Schema, Types, Document } from "mongoose";

export interface IReview extends Document {
  user: Types.ObjectId;
  targetType: "lesson" | "quiz";
  targetId: Types.ObjectId;
  rating: number;
  comment?: string;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    targetType: {
      type: String,
      enum: ["lesson", "quiz"],
      required: true,
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "targetType",
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    comment: {
      type: String,
      maxlength: 500,
      trim: true,
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
reviewSchema.index({ targetType: 1, targetId: 1, user: 1 }, { unique: true });
reviewSchema.index({ targetType: 1, targetId: 1, isApproved: 1 });
reviewSchema.index({ user: 1 });
reviewSchema.index({ targetType: 1, targetId: 1, rating: 1 });

export const Review = model<IReview>("Review", reviewSchema);
