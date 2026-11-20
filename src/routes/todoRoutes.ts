
import { Router, Request, Response, NextFunction } from "express";

import {
    createTodoSchema,
    updateTodoSchema,
    todoIdSchema
} from "../schemas/todoSchema";

import { validate } from "../middleware/validate";
import { prisma } from "../lib/prisma";
import { Prisma } from "../generated/prisma/client";
import { pagination } from "../middleware/pagination";

const router = Router();

// ----------------------------------------
// GET /api/todos
// Vraća sve zadatke
// ----------------------------------------

router.get(
    "/",
    pagination,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { page, limit, skip } = res.locals.pagination;

            const where = {
                deletedAt: null
            };

            const [todos, totalTodos] = await Promise.all([
                prisma.todo.findMany({
                    where:{
                        deletedAt: null
                    },
                    skip,
                    take: limit,
                    orderBy: {
                        id: "asc"
                    }
                }),

                prisma.todo.count({ where: { deletedAt: null } })
            ]);

            const totalPages = Math.ceil(totalTodos / limit);

            return res.status(200).json({
                data: todos,
                pagination: {
                    currentPage: page,
                    limit,
                    totalTodos,
                    totalPages,
                    hasNextPage: page < totalPages,
                    hasPreviousPage: page > 1
                }
            });
        } catch (error) {
            next(error);
        }
    }
);

// ----------------------------------------
// GET /api/todos/search?name=...
// Pretraga zadataka po nazivu
// ----------------------------------------

// ----------------------------------------
// GET /api/todos/search?name=...
// Pretraga zadataka po nazivu
// ----------------------------------------

router.get(
    "/search",
    pagination,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const name = String(req.query.name ?? "").trim();

            const { page, limit, skip } = res.locals.pagination;

            const searchPattern =
                `%${name.replace(/[\\%_]/g, "\\$&")}%`;

            const whereClause = Prisma.sql`
                "deletedAt" IS NULL
                AND unaccent(lower(name))
                    LIKE unaccent(lower(${searchPattern})) ESCAPE '\'
            `;

            const [todos, countResult] = await Promise.all([
                prisma.$queryRaw`
                    SELECT *
                    FROM "Todo"
                    WHERE ${whereClause}
                    ORDER BY "id"
                    LIMIT ${limit}
                    OFFSET ${skip}
                `,

                prisma.$queryRaw<{ count: bigint }[]>`
                    SELECT COUNT(*) AS count
                    FROM "Todo"
                    WHERE ${whereClause}
                `
            ]);

            const totalTodos = Number(countResult[0].count);
            const totalPages = Math.ceil(totalTodos / limit);

            return res.status(200).json({
                data: todos,
                pagination: {
                    currentPage: page,
                    limit,
                    totalTodos,
                    totalPages,
                    hasNextPage: page < totalPages,
                    hasPreviousPage: page > 1
                }
            });

        } catch (error) {
            next(error);
        }
    }
);

// ----------------------------------------
// GET /api/todos/completed
// Vraća završene ili nezavršene zadatke
// ----------------------------------------

router.get(
    "/status",
    pagination,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { page, limit, skip } = res.locals.pagination;

            let completed: boolean;

            if (req.query.completed === "true") {
                completed = true;
            } else if (req.query.completed === "false") {
                completed = false;
            } else {
                return res.status(400).json({
                    error: 'Query parameter "completed" must be true or false'
                });
            }

            const where = {
                completed,
                deletedAt: null
            };

            const [todos, totalTodos] = await Promise.all([
                prisma.todo.findMany({
                    where,
                    skip,
                    take: limit,
                    orderBy: {
                        id: "asc"
                    }
                }),

                prisma.todo.count({ where })
            ]);

            const totalPages = Math.ceil(totalTodos / limit);

            return res.status(200).json({
                data: todos,
                pagination: {
                    currentPage: page,
                    limit,
                    totalTodos,
                    totalPages,
                    hasNextPage: page < totalPages,
                    hasPreviousPage: page > 1
                }
            });

        } catch (error) {
            next(error);
        }
    }
);

// ----------------------------------------
// GET /api/todos/:id
// Vraća jedan zadatak prema ID-u
// ----------------------------------------

router.get(
    "/:id",
    validate(todoIdSchema, "params"),
    async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const todo = await prisma.todo.findFirst({
                where: {
                    id: req.params.id,
                    deletedAt: null
                }
            });

            if (!todo) {
                return res.status(404).json({
                    error: "Todo not found"
                });
            }

            res.json(todo);
        } catch (error) {
            next(error);
        }
    }
);

// ----------------------------------------
// POST /api/todos
// Kreiranje novog zadatka
// ----------------------------------------

router.post(
    "/",
    validate(createTodoSchema),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const todo = await prisma.todo.create({
                data: {
                    name: req.body.name,
                    completed: req.body.completed ?? false
                }
            });

            res.status(201).json(todo);
        } catch (error) {
            next(error);
        }
    }
);

// ----------------------------------------
// PUT /api/todos/:id
// Potpuna izmjena zadatka
// ----------------------------------------

router.put(
    "/:id",
    validate(todoIdSchema, "params"),
    validate(updateTodoSchema),
    async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const updatedTodo = await prisma.todo.update({
                where: {
                    id: req.params.id,
                    deletedAt: null
                },
                data: {
                    name: req.body.name,
                    completed: req.body.completed
                }
            });

            return res.status(200).json(updatedTodo);

        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === "P2025"
            ) {
                return res.status(404).json({
                    error: "Todo not found"
                });
            }

            next(error);
        }
    }
);

// ----------------------------------------
// PATCH /api/todos/:id/completed
// Označava zadatak kao završen
// ----------------------------------------

router.patch(
    "/:id/completed",
    validate(todoIdSchema, "params"),
    async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const updatedTodo = await prisma.todo.update({
                where: {
                    id: req.params.id,
                    deletedAt: null
                },
                data: {
                    completed: true
                }
            });

            return res.status(200).json(updatedTodo);

        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === "P2025"
            ) {
                return res.status(404).json({
                    error: "Todo not found"
                });
            }

            next(error);
        }
    }
);

// ----------------------------------------
// PATCH /api/todos/:id/incompleted
// Označava zadatak kao nezavršen
// ----------------------------------------

router.patch(
    "/:id/incompleted",
    validate(todoIdSchema, "params"),
    async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const updatedTodo = await prisma.todo.update({
                where: {
                    id: req.params.id,
                    deletedAt: null
                },
                data: {
                    completed: false
                }
            });

            return res.status(200).json(updatedTodo);

        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === "P2025"
            ) {
                return res.status(404).json({
                    error: "Todo not found"
                });
            }

            next(error);
        }
    }
);
// ----------------------------------------
// DELETE /api/todos/:id
// Brisanje zadatka
// ----------------------------------------

router.delete(
    "/:id",
    validate(todoIdSchema, "params"),
    async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const deletedTodo = await prisma.todo.update({
                where: {
                    id: req.params.id,
                    deletedAt: null
                },
                data: {
                    deletedAt: new Date()
                }
            });

            return res.status(200).json(deletedTodo);

        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === "P2025"
            ) {
                return res.status(404).json({
                    error: "Todo not found"
                });
            }

            next(error);
        }
    }
);

export default router;
