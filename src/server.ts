import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";

import todoRoutes from "./modules/todos/todo.routes";
import { errorHandler } from "./middleware/errorHandler";
import { swaggerSpec } from "./swagger";

import pinoHttp from "pino-http";
import { logger } from "./lib/logger";
import  helmet from "helmet";


const app = express();
app.use(helmet());

const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(pinoHttp({ logger }));

// Swagger
app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);

// Routes
app.use("/api/todos", todoRoutes);

// 404
app.use((req, res) => {
    res.status(404).json({
        error: "Route not found"
    });
});

// Global error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    logger.info({port: PORT},
        `Server is running on http://localhost:${PORT}`
    );

    logger.info(
        `Swagger: http://localhost:${PORT}/api-docs`
    );
});
