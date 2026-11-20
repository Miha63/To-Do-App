import { Request, Response, NextFunction } from "express";

export interface PaginationParams {
    page: number;
    limit: number;
    skip: number;
}

export const pagination = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100
    ) {
        return res.status(400).json({
            error: "Invalid pagination parameters"
        });
    }

    const skip = (page - 1) * limit;

    res.locals.pagination = {
        page,
        limit,
        skip
    } satisfies PaginationParams;

    next();
};