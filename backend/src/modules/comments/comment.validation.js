import { z } from "zod";

export const createCommentSchema = z.object({
  body: z.object({
    content: z.string().trim().min(1).max(5000),
    parentCommentId: z.string().length(24).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ articleId: z.string().length(24) }),
});
