import express from "express";
import authRoutes from "../../modules/auth/auth.routes.js";
import userRoutes from "../../modules/users/user.routes.js";
import articleRoutes from "../../modules/articles/article.routes.js";
import commentRoutes from "../../modules/comments/comment.routes.js";

const router = express.Router();

router.get("/status", (req, res) => {
  res.status(200).json({ success: true, message: "v1 API is operational" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/articles", articleRoutes);
router.use("/comments", commentRoutes);

export default router;
