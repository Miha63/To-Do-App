import { z } from "zod";

export interface Todo {
    id: string;
    name: string;
    completed: boolean;
}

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