import express from "express";
import { validate } from "../../core/middlewares/validate.middleware.js";
import { protect } from "../auth/auth.middleware.js";
import { createComment, listComments } from "./comment.controller.js";
import { createCommentSchema } from "./comment.validation.js";

const router = express.Router();

router.get("/:articleId", listComments);
router.post("/:articleId", protect, validate(createCommentSchema), createComment);

export default router;
