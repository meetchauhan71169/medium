import Article from "../../../modules/articles/article.model.js";

export const processMediaJob = async (job) => {
  const { articleId } = job.data;

  await Article.updateOne(
    { _id: articleId },
    { $set: { mediaStatus: "processed" } },
  );

  return { articleId, status: "processed" };
};
