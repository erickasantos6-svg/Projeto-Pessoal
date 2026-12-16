import { z } from "zod";

export const servicoSchema = z.object({
  nome: z.string().trim().min(2, "Nome muito curto").max(100),
  preco: z.number().positive("O preço deve ser maior que zero"),
  duracaoMin: z.number().int().positive("A duração deve ser maior que zero"),
});