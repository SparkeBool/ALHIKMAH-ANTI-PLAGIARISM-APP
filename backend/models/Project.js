import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    projectTitle: {
      type: String,
      required: [true, "Please provide a project title"],
      trim: true,
      unique: true,
      index: true,
    },
    studentName: {
      type: String,
      default: null,
    },
    registrationNumber: {
      type: String,
      default: null,
    },
    supervisorName: {
      type: String,
      default: null,
    },
    degreeType: {
      type: String,
      enum: ["bachelors", "masters", "phd", "capstone", "research"],
      default: null,
    },
    abstract: {
      fileName: String,
      fileSize: Number,
      uploadedAt: Date,
      plagiarismCheckId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PlagiarismCheck",
        default: null,
      },
      similarityScore: {
        type: Number,
        default: null,
      },
      similarityStatus: {
        type: String,
        enum: ["good", "warning", "critical", null],
        default: null,
      },
    },
    chapters: {
      chapter1: {
        fileName: String,
        fileSize: Number,
        uploadedAt: Date,
        plagiarismCheckId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "PlagiarismCheck",
          default: null,
        },
        similarityScore: {
          type: Number,
          default: null,
        },
        similarityStatus: {
          type: String,
          enum: ["good", "warning", "critical", null],
          default: null,
        },
      },
      chapter2: {
        fileName: String,
        fileSize: Number,
        uploadedAt: Date,
        plagiarismCheckId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "PlagiarismCheck",
          default: null,
        },
        similarityScore: {
          type: Number,
          default: null,
        },
        similarityStatus: {
          type: String,
          enum: ["good", "warning", "critical", null],
          default: null,
        },
      },
      chapter3: {
        fileName: String,
        fileSize: Number,
        uploadedAt: Date,
        plagiarismCheckId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "PlagiarismCheck",
          default: null,
        },
        similarityScore: {
          type: Number,
          default: null,
        },
        similarityStatus: {
          type: String,
          enum: ["good", "warning", "critical", null],
          default: null,
        },
      },
    },
    status: {
      type: String,
      enum: ["draft", "submitted", "reviewed", "plagiarism_detected"],
      default: "draft",
    },
    submissionDate: {
      type: Date,
      default: null,
    },
    lastModified: {
      type: Date,
      default: Date.now,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Project", projectSchema);
