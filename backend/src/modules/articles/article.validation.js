import { z } from "zod";

export const createArticleSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(180),
    content: z.string().trim().min(20).max(60000),
    excerpt: z.string().trim().max(400).optional(),
    tags: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
    coverImageUrl: z.string().url().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const likeArticleSchema = z.object({
  body: z.object({}),
  query: z.object({}).optional(),
  params: z.object({ articleId: z.string().length(24) }),
});
