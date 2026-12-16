import { Router } from "express";
import { validar } from "../middlewares/validar.js";
import { agendamentoSchema } from "../schemas/agendamentoSchema.js";
import * as handler from "../handlers/agendamentoHandler.js";

const router = Router();

router.get("/", handler.listar);
router.get("/:id", handler.buscar);
router.post("/", validar(agendamentoSchema), handler.criar);
router.put("/:id", validar(agendamentoSchema), handler.atualizar);
router.delete("/:id", handler.excluir);

export default router;