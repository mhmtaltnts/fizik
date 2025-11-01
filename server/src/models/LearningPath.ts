import mongoose from "mongoose";

const learningPathSchema = new mongoose.Schema(
	{
		title: { type: String, required: true },
		description: { type: String, required: true },
		thumbnail: { type: String },

		// Seviye ve Kategori
		grade: { type: Number, required: true },
		difficulty: {
			type: String,
			enum: ["beginner", "intermediate", "advanced"],
		},

		// Yol Haritası
		steps: [
			{
				type: {
					type: String,
					enum: ["lesson", "quiz", "topic"],
					required: true,
				},
				resourceId: { type: mongoose.Schema.Types.ObjectId, required: true },
				order: { type: Number, required: true },
				isOptional: { type: Boolean, default: false },
				estimatedDuration: { type: Number }, // dakika
			},
		],

		// Meta Bilgiler
		totalDuration: { type: Number }, // dakika
		totalXP: { type: Number, default: 0 },
		completionRate: { type: Number, default: 0 },

		// İstatistikler
		stats: {
			enrolledUsers: { type: Number, default: 0 },
			completedUsers: { type: Number, default: 0 },
			averageRating: { type: Number, default: 0 },
		},

		// Durum
		isActive: { type: Boolean, default: true },
		isPublished: { type: Boolean, default: false },

		// Yaratıcı
		createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
	},
	{
		timestamps: true,
	},
);

const LearningPath = mongoose.model("LearningPath", learningPathSchema);
export default LearningPath;
