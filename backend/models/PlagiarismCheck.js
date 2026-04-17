import mongoose from "mongoose";

const plagiarismCheckSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      enum: ["abstract", "chapter1", "chapter2", "chapter3", "other"],
      default: "other",
    },
    fileContent: {
      type: String,
      default: null,
      select: false, // Don't include in queries by default (large field)
    },
    similarity: {
      percentage: {
        type: Number,
        min: 0,
        max: 100,
        required: true,
      },
      status: {
        type: String,
        enum: ["good", "warning", "critical"],
        required: true,
      },
    },
    matchedSources: [
      {
        source: String,
        percentage: Number,
        matches: Number,
      },
    ],
    totalMatches: {
      type: Number,
      default: 0,
    },
    pageCount: {
      type: Number,
      default: 0,
    },
    checkDate: {
      type: Date,
      default: Date.now,
    },
    details: {
      wordsAnalyzed: Number,
      uniqueWords: Number,
      language: String,
    },
    report: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

// Index for efficient queries
plagiarismCheckSchema.index({ user: 1, checkDate: -1 });
plagiarismCheckSchema.index({ "similarity.percentage": 1 });

export default mongoose.model("PlagiarismCheck", plagiarismCheckSchema);
