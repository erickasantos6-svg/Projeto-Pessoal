import { prisma } from "../lib/prisma.js";

export const listar = async (req, res) => {
  const clientes = await prisma.cliente.findMany({ orderBy: { nome: "asc" } });
  res.json(clientes);
};

export const buscar = async (req, res) => {
  const cliente = await prisma.cliente.findUnique({
    where: { id: Number(req.params.id) },
    include: { agendamentos: { include: { servico: true } } }, // histórico
  });
  if (!cliente) return res.status(404).json({ erro: "Cliente não encontrado" });
  res.json(cliente);
};

export const criar = async (req, res) => {
  const cliente = await prisma.cliente.create({ data: req.body });
  res.status(201).json(cliente);
};

export const atualizar = async (req, res) => {
  const cliente = await prisma.cliente.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });
  res.json(cliente);
};

export const excluir = async (req, res) => {
  await prisma.cliente.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
};