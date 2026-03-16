import express from "express";
import { protect } from "../auth/auth.middleware.js";
import { validate } from "../../core/middlewares/validate.middleware.js";
import { followSchema } from "./user.validation.js";
import { followUser, listFollowers, unfollowUser } from "./user.controller.js";

const router = express.Router();

router.get("/:userId/followers", listFollowers);
router.post("/follow", protect, validate(followSchema), followUser);
router.delete("/follow/:userId", protect, unfollowUser);

export default router;
