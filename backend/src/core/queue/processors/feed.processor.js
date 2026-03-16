import mongoose from "mongoose";
import Follow from "../../../modules/users/follow.model.js";
import FeedEdge from "../../../modules/articles/feed-edge.model.js";

const toObjectId = (value) => new mongoose.Types.ObjectId(value);

export const processFeedFanoutJob = async (job) => {
  const { articleId, authorId, createdAt } = job.data;

  const followers = await Follow.find({ followingId: authorId })
    .select("followerId")
    .lean();

  const uniqueRecipients = new Set(followers.map((f) => String(f.followerId)));
  uniqueRecipients.add(String(authorId));

  const writes = [...uniqueRecipients].map((recipientId) => ({
    updateOne: {
      filter: {
        userId: toObjectId(recipientId),
        articleId: toObjectId(articleId),
      },
      update: {
        $setOnInsert: {
          userId: toObjectId(recipientId),
          articleId: toObjectId(articleId),
          authorId: toObjectId(authorId),
          createdAtSource: new Date(createdAt),
        },
      },
      upsert: true,
    },
  }));

  if (!writes.length) {
    return { upserted: 0 };
  }

  const result = await FeedEdge.bulkWrite(writes, { ordered: false });
  return {
    upserted: result.upsertedCount || 0,
    matched: result.matchedCount || 0,
  };
};
