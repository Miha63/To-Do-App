import type { Request, Response } from "express";
import type { Todo } from "./todo.types";
import type { CreateTodoInput, PaginationParams, UpdateTodoInput } from "./todo.schema";
import * as todoService from "./todo.service";

type TodoParams = { id: string };

function respondWithTodo(res: Response, todo: Todo | null) {
    if (!todo) {
        return res.status(404).json({ error: "Todo not found" });
    }

    return res.json(todo);
}

export async function list(pagination: PaginationParams, _req: Request, res: Response) {
    res.json(await todoService.list(pagination));
}

export async function search(pagination: PaginationParams, req: Request, res: Response) {
    const name = String(req.query.name ?? "");
    res.json(await todoService.search(name, pagination));
}

export async function listByStatus(pagination: PaginationParams, req: Request, res: Response) {
    const { completed } = req.query;
    if (completed !== "true" && completed !== "false") {
        return res.status(400).json({
            error: 'Query parameter "completed" must be true or false'
        });
    }

    return res.json(await todoService.list(pagination, completed === "true"));
}

export async function get(req: Request<TodoParams>, res: Response) {
    return respondWithTodo(res, await todoService.get(req.params.id));
}

export async function create(req: Request<{}, unknown, CreateTodoInput>, res: Response) {
    const todo = await todoService.create(req.body);
    req.log.info({ todoId: todo.id }, "Zadatak kreiran");
    res.status(201).json(todo);
}

export async function update(req: Request<TodoParams, unknown, UpdateTodoInput>, res: Response) {
    return respondWithTodo(res, await todoService.update(req.params.id, req.body));
}

export function setCompleted(completed: boolean) {
    return async (req: Request<TodoParams>, res: Response) => {
        return respondWithTodo(res, await todoService.update(req.params.id, { completed }));
    };
}

export async function remove(req: Request<TodoParams>, res: Response) {
    return respondWithTodo(res, await todoService.remove(req.params.id));
}
