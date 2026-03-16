import mongoose from "mongoose";
import ApiResponse from "../../core/utils/ApiResponse.js";
import AppError from "../../core/utils/AppError.js";
import catchAsync from "../../core/utils/catchAsync.js";
import Follow from "./follow.model.js";
import User from "./user.model.js";

export const followUser = catchAsync(async (req, res, next) => {
  const followerId = req.user._id;
  const { followingId } = req.body;

  if (!mongoose.Types.ObjectId.isValid(followingId)) {
    return next(new AppError("Invalid user id", 400, "INVALID_USER_ID"));
  }

  if (String(followerId) === String(followingId)) {
    return next(new AppError("Cannot follow yourself", 400, "FOLLOW_SELF"));
  }

  const target = await User.findById(followingId).select("+isActive");
  if (!target || !target.isActive) {
    return next(new AppError("Target user not found", 404, "TARGET_NOT_FOUND"));
  }

  const result = await Follow.updateOne(
    { followerId, followingId },
    { $setOnInsert: { followerId, followingId } },
    { upsert: true },
  );

  if (result.upsertedCount > 0) {
    await Promise.all([
      User.updateOne({ _id: followerId }, { $inc: { followingCount: 1 } }),
      User.updateOne({ _id: followingId }, { $inc: { followerCount: 1 } }),
    ]);
  }

  res.status(200).json(new ApiResponse(200, null, "Followed successfully"));
});

export const unfollowUser = catchAsync(async (req, res) => {
  const followerId = req.user._id;
  const followingId = req.params.userId;

  const result = await Follow.deleteOne({ followerId, followingId });

  if (result.deletedCount > 0) {
    await Promise.all([
      User.updateOne({ _id: followerId }, { $inc: { followingCount: -1 } }),
      User.updateOne({ _id: followingId }, { $inc: { followerCount: -1 } }),
    ]);
  }

  res.status(200).json(new ApiResponse(200, null, "Unfollowed successfully"));
});

export const listFollowers = catchAsync(async (req, res) => {
  const userId = req.params.userId;

  const followers = await Follow.find({ followingId: userId })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("followerId", "name username avatarUrl")
    .lean();

  res
    .status(200)
    .json(new ApiResponse(200, followers, "Followers fetched successfully"));
});
