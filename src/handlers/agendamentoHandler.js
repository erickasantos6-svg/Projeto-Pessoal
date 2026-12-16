import { prisma } from "../lib/prisma.js";

const incluir = { cliente: true, servico: true };

export const listar = async (req, res) => {
  const agendamentos = await prisma.agendamento.findMany({
    include: incluir,
    orderBy: { dataHora: "asc" },
  });
  res.json(agendamentos);
};

export const buscar = async (req, res) => {
  const agendamento = await prisma.agendamento.findUnique({
    where: { id: Number(req.params.id) },
    include: incluir,
  });
  if (!agendamento) {
    return res.status(404).json({ erro: "Agendamento não encontrado" });
  }
  res.json(agendamento);
};

export const criar = async (req, res) => {
  const { clienteId, servicoId, dataHora } = req.body;

  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente) return res.status(400).json({ erro: "Cliente não existe" });

  const servico = await prisma.servico.findUnique({ where: { id: servicoId } });
  if (!servico) return res.status(400).json({ erro: "Serviço não existe" });

  // impede dois agendamentos ativos no mesmo horário
  const conflito = await prisma.agendamento.findFirst({
    where: { dataHora, status: { not: "CANCELADO" } },
  });
  if (conflito) {
    return res.status(409).json({ erro: "Horário já está ocupado" });
  }

  const agendamento = await prisma.agendamento.create({
    data: req.body,
    include: incluir,
  });
  res.status(201).json(agendamento);
};

export const atualizar = async (req, res) => {
  const agendamento = await prisma.agendamento.update({
    where: { id: Number(req.params.id) },
    data: req.body,
    include: incluir,
  });
  res.json(agendamento);
};

export const excluir = async (req, res) => {
  await prisma.agendamento.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
};