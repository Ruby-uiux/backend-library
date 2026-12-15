import { z } from "zod";

export const createBookSchema = z.object({
  title: z.string().trim().min(1, "title хоосон байна"),
  price: z.number().int().positive(),
  authorId: z.number().int().positive(),
  isAvailable: z.boolean().optional()
}).strict();

export const updateBookSchema = createBookSchema.partial();

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sort: z.enum(["title", "price", "createdAt"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  q: z.string().trim().optional(),
  author: z.string().trim().optional(),
  authorId: z.coerce.number().int().positive().optional(),
  available: z.enum(["true", "false"]).optional(),
  minPrice: z.coerce.number().int().optional(),
  maxPrice: z.coerce.number().int().optional()
}).strict();

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive()
}).strict();
