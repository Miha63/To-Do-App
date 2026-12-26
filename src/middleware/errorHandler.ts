import { Request, Response, NextFunction } from "express";

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    req.log.error({ err }, "Greška pri obradi zahtjeva");

    res.status(500).json({
        error: "Internal server error"
    });
};