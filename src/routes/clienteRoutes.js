import { Router } from "express";
import { validar } from "../middlewares/validar.js";
import { clienteSchema } from "../schemas/clienteSchema.js";
import * as handler from "../handlers/clienteHandler.js";

const router = Router();

router.get("/", handler.listar);
router.get("/:id", handler.buscar);
router.post("/", validar(clienteSchema), handler.criar);
router.put("/:id", validar(clienteSchema), handler.atualizar);
router.delete("/:id", handler.excluir);

export default router;