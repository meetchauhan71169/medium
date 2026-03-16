import Notification from "../../../modules/users/notification.model.js";

export const processNotificationFanoutJob = async (job) => {
  const { userId, actorId, articleId, commentId, type, payload } = job.data;

  const notification = await Notification.create({
    userId,
    actorId,
    articleId: articleId || null,
    commentId: commentId || null,
    type,
    payload: payload || {},
  });

  return { id: String(notification._id) };
};
