import { z } from "zod";

export const followSchema = z.object({
  body: z.object({
    followingId: z.string().length(24),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});
