import { model, Schema } from "mongoose";

// 7. KULLANICI BAŞARILARI MODELİ
const UserAchievementSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    achievement: {
      type: Schema.Types.ObjectId,
      ref: "Achievement",
      required: true,
    },
    earnedAt: { type: Date, default: Date.now },
    progress: { type: Number, default: 100 }, // Başarı tamamlanma yüzdesi
  },
  {
    timestamps: true,
  }
);

export const UserAchievement = model("UserAchievement", UserAchievementSchema);
