import { Schema, Document, Types, model, Model } from "mongoose";

export interface ITopic extends Document {
  title: string;
  slug: string;
  description: string;

  // Hiyerarşi
  grade: number;
  unit: number;
  order: number;

  // İçerik
  thumbnail?: string;
  difficulty: "easy" | "medium" | "hard";
  estimatedDuration?: number;

  // İlişkiler
  prerequisites: Types.ObjectId[];
  relatedTopics: Types.ObjectId[];

  // Etiketler ve Kategoriler
  tags: string[];
  keywords: string[];

  // Durum
  isActive: boolean;
  isPublished: boolean;

  // Meta Bilgiler
  createdBy: Types.ObjectId;
  lastUpdatedBy: Types.ObjectId;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

export interface ITopicModel
  extends Model<ITopic, any, any, any, any, any, any> {}

const topicSchema = new Schema<ITopic>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },

    grade: { type: Number, required: true, min: 9, max: 12 },
    unit: { type: Number, required: true },
    order: { type: Number, required: true },

    thumbnail: { type: String },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    estimatedDuration: { type: Number },

    prerequisites: [{ type: Schema.Types.ObjectId, ref: "Topic" }],
    relatedTopics: [{ type: Schema.Types.ObjectId, ref: "Topic" }],

    tags: [{ type: String }],
    keywords: [{ type: String }],

    isActive: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: false },

    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lastUpdatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  }
);

topicSchema.index({ grade: 1, unit: 1 });
topicSchema.index({ isPublished: 1, isActive: 1 });
topicSchema.index({ title: "text", description: "text", keywords: "text" });

const Topic = model<ITopic, ITopicModel>("Topic", topicSchema);
export default Topic;
