import mongoose, { InferSchemaType, Model } from "mongoose";

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },

    // İlişkiler
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Topic",
      required: true,
    },
    order: { type: Number, required: true },

    // İçerik Türleri
    content: {
      // Teori
      theory: {
        introduction: { type: String },
        mainContent: { type: String, required: true },
        summary: { type: String },
        keyPoints: [{ type: String }],
      },

      // Medya İçerikleri
      media: {
        images: [
          {
            url: { type: String },
            caption: { type: String },
            alt: { type: String },
          },
        ],
        videos: [
          {
            url: { type: String },
            title: { type: String },
            duration: { type: Number }, // saniye
            thumbnail: { type: String },
          },
        ],
        animations: [
          {
            url: { type: String },
            title: { type: String },
            description: { type: String },
          },
        ],
        simulations: [
          {
            url: { type: String },
            title: { type: String },
            description: { type: String },
            interactionLevel: { type: String, enum: ["low", "medium", "high"] },
          },
        ],
      },

      // Formüller ve Denklemler
      formulas: [
        {
          name: { type: String },
          formula: { type: String }, // LaTeX formatında
          description: { type: String },
          variables: [
            {
              symbol: { type: String },
              name: { type: String },
              unit: { type: String },
            },
          ],
        },
      ],

      // Örnek Problemler
      examples: [
        {
          title: { type: String },
          problem: { type: String },
          solution: { type: String },
          difficulty: { type: String, enum: ["easy", "medium", "hard"] },
          steps: [{ type: String }],
        },
      ],
      diagrams: [
        {
          title: { type: String },
          description: { type: String },
          dotCode: { type: String }, // Graphviz DOT dili
          renderOptions: {
            engine: { type: String, default: "dot" }, // dot, neato, circo vb.
            format: { type: String, default: "svg" },
          },
        },
      ],
    },

    // Öğrenme Hedefleri
    learningObjectives: [{ type: String }],

    // Değerlendirme Kriterleri
    assessmentCriteria: [{ type: String }],

    // Meta Bilgiler
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    estimatedDuration: { type: Number, required: true }, // dakika
    xpReward: { type: Number, default: 10 },

    // İstatistikler
    stats: {
      viewCount: { type: Number, default: 0 },
      completionCount: { type: Number, default: 0 },
      averageRating: { type: Number, default: 0 },
      averageCompletionTime: { type: Number, default: 0 },
    },

    // Durum
    isActive: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: false },

    // Yazan Kişi
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    lastUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
  }
);

const Lesson = mongoose.model("Lesson", lessonSchema);
export default Lesson;
