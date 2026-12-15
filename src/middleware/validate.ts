import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";

type ValidationSource = "body" | "params" | "query";

export const validate = <T>(
    schema: ZodType<T>,
    source: ValidationSource = "body",
    onValid?: (data: T, req: Request, res: Response) => unknown
) => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            return res.status(400).json({
                error: "Validation failed",
                details: result.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        if (source === "body") {
            req.body = result.data;
        }

        if (onValid) {
            return onValid(result.data, req, res);
        }

        next();
    };
};
