import type { PaginationParams } from "./todo.schema";
import type { Todo, TodoUpdate } from "./todo.types";
import * as todoRepository from "./todo.repository";

function paginate(
    { data, totalTodos }: { data: Todo[]; totalTodos: number },
    { page, limit }: PaginationParams
) {
    const totalPages = Math.ceil(totalTodos / limit);
    return {
        data,
        pagination: {
            currentPage: page,
            limit,
            totalTodos,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
}
//ovdje bih mogao da dodam jos neke funkcionalnosti, npr. da se filtrira po datumu kreiranja ili da se vrati samo aktivni todo-i, ali za sada cu ostaviti ovako
//uglavnom vrlo skromna bussiness logika za sada, najvise ime u repository
export async function list(pagination: PaginationParams, completed?: boolean) {
    return paginate(await todoRepository.list(pagination, completed), pagination);
}

export async function search(name: string, pagination: PaginationParams) {
    return paginate(await todoRepository.search(name.trim(), pagination), pagination);
}

export function get(id: string) {
    return todoRepository.findById(id);
}

export function create({ name, completed = false }: Pick<Todo, "name"> & { completed?: boolean }) {
    return todoRepository.create({ name, completed });
}

export function update(id: string, changes: TodoUpdate) {
    return todoRepository.updateActive(id, changes);
}

export function remove(id: string) {
    return todoRepository.updateActive(id, { deletedAt: new Date() });
}
