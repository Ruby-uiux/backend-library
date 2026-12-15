import { Router } from "express";
import * as controller from "../controllers/books.controller.js";
import { validate } from "../middlewares/validate.js";
import {
  createBookSchema,
  idParamsSchema,
  listQuerySchema,
  updateBookSchema
} from "../schemas/book.js";

const router = Router();

router.get("/", validate(listQuerySchema, "query"), controller.list);
router.get("/search", validate(listQuerySchema, "query"), controller.list);
router.get("/:id", validate(idParamsSchema, "params"), controller.getOne);
router.post("/", validate(createBookSchema), controller.create);
router.patch("/:id",
  validate(idParamsSchema, "params"),
  validate(updateBookSchema),
  controller.update
);
router.delete("/:id", validate(idParamsSchema, "params"), controller.remove);

export default router;
