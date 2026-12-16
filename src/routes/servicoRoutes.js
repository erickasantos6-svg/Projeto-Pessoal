import { Router } from "express";
import { validar } from "../middlewares/validar.js";
import { servicoSchema } from "../schemas/servicoSchema.js";
import * as handler from "../handlers/servicoHandler.js";

const router = Router();

router.get("", handler.listar);
router.get("/:id", handler.buscar);
router.post("", validar(servicoSchema), handler.criar);
router.put("/:id", validar(servicoSchema), handler.atualizar);
router.delete("/:id", handler.excluir);

export default router;