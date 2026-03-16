import mongoose from "mongoose";
import ApiResponse from "../../core/utils/ApiResponse.js";
import AppError from "../../core/utils/AppError.js";
import catchAsync from "../../core/utils/catchAsync.js";
import Article from "./article.model.js";
import { enqueueFeedFanout, enqueueMediaProcessing } from "../../core/queue/producer.js";

const toSlug = (title) =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export const createArticle = catchAsync(async (req, res) => {
  const { title, content, excerpt, tags, coverImageUrl } = req.body;
  const slugBase = toSlug(title);
  const slug = `${slugBase}-${Date.now()}`;

  const article = await Article.create({
    authorId: req.user._id,
    title,
    slug,
    content,
    excerpt: excerpt || "",
    tags: tags || [],
    coverImageUrl: coverImageUrl || null,
    mediaStatus: coverImageUrl ? "pending" : "processed",
  });

  await enqueueFeedFanout({
    articleId: String(article._id),
    authorId: String(req.user._id),
    createdAt: article.createdAt.toISOString(),
  }, `feed-fanout:${article._id}`);

  if (coverImageUrl) {
    await enqueueMediaProcessing(
      {
        articleId: String(article._id),
        mediaUrl: coverImageUrl,
      },
      `media-processing:${article._id}`,
    );
  }

  res.status(201).json(new ApiResponse(201, article, "Article created"));
});

export const listArticles = catchAsync(async (req, res) => {
  const { cursor } = req.query;
  const query = { isPublished: true };

  if (cursor && mongoose.Types.ObjectId.isValid(cursor)) {
    query._id = { $lt: cursor };
  }

  const articles = await Article.find(query)
    .sort({ _id: -1 })
    .limit(20)
    .select("title slug excerpt tags authorId createdAt likeCount commentCount")
    .lean();

  const nextCursor = articles.length ? String(articles[articles.length - 1]._id) : null;

  res
    .status(200)
    .json(new ApiResponse(200, { items: articles, nextCursor }, "Articles fetched"));
});

export const getArticleBySlug = catchAsync(async (req, res, next) => {
  const article = await Article.findOne({ slug: req.params.slug, isPublished: true })
    .populate("authorId", "name username avatarUrl")
    .lean();

  if (!article) {
    return next(new AppError("Article not found", 404, "ARTICLE_NOT_FOUND"));
  }

  await Article.updateOne({ _id: article._id }, { $inc: { viewCount: 1 } });

  res.status(200).json(new ApiResponse(200, article, "Article fetched"));
});

export const likeArticle = catchAsync(async (req, res, next) => {
  const { articleId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    return next(new AppError("Invalid article id", 400, "INVALID_ARTICLE_ID"));
  }

  const update = await Article.updateOne(
    { _id: articleId, isPublished: true },
    { $inc: { likeCount: 1 } },
  );

  if (!update.matchedCount) {
    return next(new AppError("Article not found", 404, "ARTICLE_NOT_FOUND"));
  }

  res.status(200).json(new ApiResponse(200, null, "Article liked"));
});
