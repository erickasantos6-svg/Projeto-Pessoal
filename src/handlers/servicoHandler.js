import { prisma } from "../lib/prisma.js";

export const listar = async (req, res) => {
    const servicos = await prisma.servico.findMany({ orderBy: { nome: "asc"} });
    res.json(servicos);
};

export const buscar = async (req, res) => {
    const servico = await prisma.servico.findUnique({ 
        where: { id: Number(req.params.id) } 
    });
    if (!servico) {
        return res.status(404).json({ error: "Serviço não encontrado" });
    }
    res.json(servico);
};

export const criar = async (req, res) => {
    const servico = await prisma.servico.create({ data: req.body });
    res.status(201).json(servico);
};

export const atualizar = async (req, res) => {
    const servico = await prisma.servico.update({
        where: { id: Number(req.params.id) },
        data: req.body,
    });
    res.json(servico);
};

export const excluir = async (req, res) => {
    await prisma.servico.delete({ 
        where: { id: Number(req.params.id) } });
    res.status(204).send();
};
