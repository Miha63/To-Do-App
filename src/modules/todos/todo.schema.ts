import { z } from "zod";

export const paginationSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10)
}).refine(({ page, limit }) => (page - 1) * limit <= 2_147_483_647, {
    path: ["page"],
    message: "Page is too large for the requested limit"
});

export type PaginationParams = z.infer<typeof paginationSchema>;

export const createTodoSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "Name must contain at least 3 characters.")
        .max(50, "Name must not exceed 50 characters."),

    completed: z
        .boolean()
        .optional()
});

export const updateTodoSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "Name must contain at least 3 characters.")
        .max(50, "Name must not exceed 50 characters."),

    completed: z
        .boolean()
});
export const todoIdSchema = z.object({
    id: z.uuid("Invalid Todo ID format.")
});
export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
