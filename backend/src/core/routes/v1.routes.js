import express from "express";

// Import module-specific routes (you will create these next)
// import userRoutes from "../../modules/users/user.routes.js";
// import articleRoutes from "../../modules/articles/article.routes.js";

const router = express.Router();

router.get("/status", (req, res) => {
  res.status(200).json({ success: true, message: "v1 API is operational" });
});

// Mount the module routes
// router.use("/users", userRoutes);
// router.use("/articles", articleRoutes);

export default router;
