import mongoose from "mongoose";
import ApiResponse from "../../core/utils/ApiResponse.js";
import AppError from "../../core/utils/AppError.js";
import catchAsync from "../../core/utils/catchAsync.js";
import Comment from "./comment.model.js";
import Article from "../articles/article.model.js";
import { enqueueNotificationFanout } from "../../core/queue/producer.js";

export const createComment = catchAsync(async (req, res, next) => {
  const { articleId } = req.params;
  const { content, parentCommentId } = req.body;

  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    return next(new AppError("Invalid article id", 400, "INVALID_ARTICLE_ID"));
  }

  const article = await Article.findById(articleId).select("authorId");
  if (!article) {
    return next(new AppError("Article not found", 404, "ARTICLE_NOT_FOUND"));
  }

  const comment = await Comment.create({
    articleId,
    authorId: req.user._id,
    content,
    parentCommentId: parentCommentId || null,
  });

  await Article.updateOne({ _id: articleId }, { $inc: { commentCount: 1 } });

  if (String(article.authorId) !== String(req.user._id)) {
    await enqueueNotificationFanout(
      {
        type: "comment",
        userId: String(article.authorId),
        actorId: String(req.user._id),
        articleId: String(articleId),
        commentId: String(comment._id),
      },
      `notif-comment:${comment._id}`,
    );
  }

  res.status(201).json(new ApiResponse(201, comment, "Comment created"));
});

export const listComments = catchAsync(async (req, res, next) => {
  const { articleId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    return next(new AppError("Invalid article id", 400, "INVALID_ARTICLE_ID"));
  }

  const comments = await Comment.find({
    articleId,
    isDeleted: false,
  })
    .sort({ createdAt: -1 })
    .limit(200)
    .populate("authorId", "name username avatarUrl")
    .lean();

  res.status(200).json(new ApiResponse(200, comments, "Comments fetched"));
});
