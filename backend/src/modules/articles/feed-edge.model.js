import mongoose from "mongoose";

const feedEdgeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    articleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Article",
      required: true,
      index: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    createdAtSource: {
      type: Date,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

feedEdgeSchema.index({ userId: 1, articleId: 1 }, { unique: true });
feedEdgeSchema.index({ userId: 1, createdAtSource: -1 });

const FeedEdge = mongoose.model("FeedEdge", feedEdgeSchema);

export default FeedEdge;
