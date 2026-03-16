import express from "express";
import { validate } from "../../core/middlewares/validate.middleware.js";
import { protect } from "../auth/auth.middleware.js";
import {
  createArticle,
  getArticleBySlug,
  likeArticle,
  listArticles,
} from "./article.controller.js";
import { createArticleSchema, likeArticleSchema } from "./article.validation.js";

const router = express.Router();

router.get("/", listArticles);
router.get("/:slug", getArticleBySlug);
router.post("/", protect, validate(createArticleSchema), createArticle);
router.post("/:articleId/like", protect, validate(likeArticleSchema), likeArticle);

export default router;
