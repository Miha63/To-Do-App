import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import type { PaginationParams } from "./todo.schema";
import type { Todo, TodoUpdate } from "./todo.types";

function toPrismaPagination({ page, limit }: PaginationParams) {
    return { skip: (page - 1) * limit, take: limit };
}

async function findPage(pagination: PaginationParams, filters: Prisma.TodoWhereInput) {
    const where = { ...filters, deletedAt: null };
    const [data, totalTodos] = await Promise.all([
        prisma.todo.findMany({
            where,
            ...toPrismaPagination(pagination),
            orderBy: { id: "asc" }
        }),
        prisma.todo.count({ where })
    ]);
    return { data, totalTodos };
}

export function list(page: PaginationParams, completed?: boolean) {
    return findPage(page, { completed });
}

export function search(name: string, page: PaginationParams) {
    // Use the same normalization as the generated searchName column.
    const normalizedName = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const literalSubstring = normalizedName.replace(/[\\%_]/g, "\\$&");
    return findPage(page, {
        searchName: { contains: literalSubstring, mode: "insensitive" }
    });
}

export function findById(id: string) {
    return prisma.todo.findFirst({ where: { id, deletedAt: null } });
}

export function create(data: Pick<Todo, "name" | "completed">) {
    return prisma.todo.create({ data });
}

export async function updateActive(
    id: string,
    data: TodoUpdate & { deletedAt?: Date }
) {
    try {
        return await prisma.todo.update({
            where: { id, deletedAt: null },
            data
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return null;
        }

        throw error;
    }
}
