export interface Todo {
    id: string;
    name: string;
    completed: boolean;
    deletedAt: Date | null;
}

export type TodoUpdate = Partial<Pick<Todo, "name" | "completed">>;
