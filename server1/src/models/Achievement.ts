// 6. BAŞARI MODELİ (Achievement)
import { model, Schema } from "mongoose";

const achievementSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, required: true },

    // Koşullar
    criteria: {
      type: {
        type: String,
        enum: [
          "quiz_score",
          "lesson_complete",
          "streak",
          "total_xp",
          "topic_master",
        ],
        required: true,
      },
      value: { type: Number, required: true },
      target: { type: String }, // belirli konu, quiz vb.
    },

    // Ödüller
    rewards: {
      xp: { type: Number, default: 0 },
      badge: { type: String },
      title: { type: String },
    },

    // Kategori
    category: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "special"],
      default: "beginner",
    },

    // Durum
    isActive: { type: Boolean, default: true },
    rarity: {
      type: String,
      enum: ["common", "rare", "epic", "legendary"],
      default: "common",
    },
  },
  {
    timestamps: true,
  }
);

export const Achievement = model("Achievement", achievementSchema);
