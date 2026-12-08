import { z } from 'zod';
export const registerSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128)
});
export const loginSchema = registerSchema;
export const collectionSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(2000).optional().default('')
});
export const itemSchema = z.object({
  collectionId: z.string().uuid(),
  name: z.string().min(1).max(120),
  itemType: z.string().min(1).max(40).default('other')
});
export const statusSchema = z.object({
  status: z.enum(['planned', 'owned', 'wishlist', 'archived'])
});