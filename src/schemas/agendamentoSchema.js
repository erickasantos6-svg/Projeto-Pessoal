import { z } from "zod";

export const agendamentoSchema = z.object({
  clienteId: z.number().int().positive(),
  servicoId: z.number().int().positive(),
  dataHora: z.coerce.date({ error: "Data e hora inválidas" }),
  status: z.enum(["AGENDADO", "CONCLUIDO", "CANCELADO"]).optional(),
});