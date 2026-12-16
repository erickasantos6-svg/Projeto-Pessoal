export const validar = (schema) => (req, res, next) => {
    const resultado = schema.safeParse(req.body);
    if (!resultado.success) {
        return res.status(400).json({ error: resultado.error.errors });
    }
    req.body = resultado.data;
    next();
};