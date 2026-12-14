import { Router } from "express";
import * as products from "../controllers/product.controller.js";
import { validate } from "../middlewares/validate.js";
import { idParamSchema, productQuerySchema, productSchema } from "../validators/product.schema.js";

const router = Router();
router.get("/", validate(productQuerySchema, "query"), products.getAll);
router.get("/:id", validate(idParamSchema, "params"), products.getById);
router.post("/", validate(productSchema), products.create);
router.put("/:id", validate(idParamSchema, "params"), validate(productSchema), products.update);
router.delete("/:id", validate(idParamSchema, "params"), products.remove);

export default router;
