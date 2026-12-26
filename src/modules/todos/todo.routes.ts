import { Router } from "express";
import { validate } from "../../middleware/validate";
import * as todoController from "./todo.controller";
import { createTodoSchema, paginationSchema, todoIdSchema, updateTodoSchema } from "./todo.schema";

const router = Router();
const validateId = validate(todoIdSchema, "params");

router.get("/", validate(paginationSchema, "query", todoController.list));
router.get("/search", validate(paginationSchema, "query", todoController.search));
router.get("/status", validate(paginationSchema, "query", todoController.listByStatus));
router.get("/:id", validateId, todoController.get);
router.post("/", validate(createTodoSchema), todoController.create);
router.put("/:id", validateId, validate(updateTodoSchema), todoController.update);
router.patch("/:id/completed", validateId, todoController.setCompleted(true));
router.patch("/:id/incompleted", validateId, todoController.setCompleted(false));
router.delete("/:id", validateId, todoController.remove);

export default router;
