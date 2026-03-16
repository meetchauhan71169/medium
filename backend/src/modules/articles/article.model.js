import mongoose from "mongoose";

const articleSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    excerpt: {
      type: String,
      default: "",
      maxlength: 400,
    },
    content: {
      type: String,
      required: true,
      maxlength: 60000,
    },
    coverImageUrl: {
      type: String,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    likeCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    commentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    mediaStatus: {
      type: String,
      enum: ["pending", "processed", "failed"],
      default: "pending",
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

articleSchema.index({ authorId: 1, createdAt: -1 });
articleSchema.index({ isPublished: 1, createdAt: -1 });
articleSchema.index({ tags: 1, createdAt: -1 });

const Article = mongoose.model("Article", articleSchema);

export default Article;
