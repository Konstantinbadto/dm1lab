"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paginationSchema = exports.uuidParamsSchema = exports.changeItemStatusSchema = exports.createItemSchema = exports.updateCollectionSchema = exports.createCollectionSchema = void 0;
const zod_1 = require("zod");
const descriptionSchema = zod_1.z
    .string()
    .max(10000, "description must not exceed 10000 characters")
    .nullable()
    .optional();
exports.createCollectionSchema = zod_1.z.object({
    user_id: zod_1.z.string().uuid(),
    name: zod_1.z.string().trim().min(1).max(100),
    description: descriptionSchema,
}).strict();
exports.updateCollectionSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(1).max(100).optional(),
    description: descriptionSchema,
})
    .strict()
    .refine((data) => data.name !== undefined ||
    data.description !== undefined, {
    message: "at least one field must be provided",
    path: ["name"],
});
exports.createItemSchema = zod_1.z.object({
    collection_id: zod_1.z.string().uuid(),
    type_id: zod_1.z.number().int().min(1).max(32767),
    status: zod_1.z.enum(["IN_STOCK", "LENT_TO_FRIEND", "WANTED"]),
    title: zod_1.z.string().trim().min(1).max(255),
    creator: zod_1.z.string().max(255).nullable().optional(),
    description: descriptionSchema,
}).strict();
exports.changeItemStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(["IN_STOCK", "LENT_TO_FRIEND", "WANTED"]),
}).strict();
exports.uuidParamsSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
}).strict();
exports.paginationSchema = zod_1.z.object({
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(20),
    offset: zod_1.z.coerce.number().int().min(0).default(0),
}).strict();
