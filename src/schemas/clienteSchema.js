import { z } from "zod";

export const clienteSchema = z.object({
  nome: z.string().trim().min(2, "Nome muito curto").max(100),
  telefone: z
    .string()
    .transform((v) => v.replace(/\D/g, "")) // tira os parênteses, traço e espaços
    .pipe(z.string().min(10, "Telefone inválido").max(11, "Telefone inválido")),
});