
import { z } from "zod";

const descriptionSchema = z
  .string()
  .max(10000, "description must not exceed 10000 characters")
  .nullable()
  .optional();

export const createCollectionSchema = z.object({
  user_id: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  description: descriptionSchema,
}).strict();

export const updateCollectionSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  description: descriptionSchema,
})
  .strict()
  .refine(
    (data) =>
      data.name !== undefined ||
      data.description !== undefined,
    {
      message: "at least one field must be provided",
      path: ["name"],
    }
  );

export const createItemSchema = z.object({
  collection_id: z.string().uuid(),
  type_id: z.number().int().min(1).max(32767),
  status: z.enum(["IN_STOCK", "LENT_TO_FRIEND", "WANTED"]),
  title: z.string().trim().min(1).max(255),
  creator: z.string().max(255).nullable().optional(),
  description: descriptionSchema,
}).strict();

export const changeItemStatusSchema = z.object({
  status: z.enum(["IN_STOCK", "LENT_TO_FRIEND", "WANTED"]),
}).strict();

export const uuidParamsSchema = z.object({
  id: z.string().uuid(),
}).strict();

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
}).strict();

export type CreateCollectionDto =
  z.infer<typeof createCollectionSchema>;

export type UpdateCollectionDto =
  z.infer<typeof updateCollectionSchema>;

export type CreateItemDto =
  z.infer<typeof createItemSchema>;

export type ChangeItemStatusDto =
  z.infer<typeof changeItemStatusSchema>;
