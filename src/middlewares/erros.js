export const tratarErros = (err, req, res, next) => {
    // Registro não encontrado
    if (err.code === 'P2025') {
        return res.status(404).json({ erro: "Registro não encontrado"});
    }
    // Violação de chave estrangeira (exclusão de registro que está sendo referenciado)
    if (err.code === 'P2003') {
        return res.status(409).json({ erro: "Este registro está em uso e não pode ser excluído" });
    }
    // Valor repitido em campo único
    if (err.code === 'P2002') {
        return res.status(409).json({ erro: "Já existe um registro com este valor em um campo único" });
    }
    console.error(err);
    return res.status(500).json({ erro: "Erro interno do servidor" });
}