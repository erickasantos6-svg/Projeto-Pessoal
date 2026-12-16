    import "dotenv/config";
    import express from "express";
    import cors from "cors";
    import servicoRoutes from "./routes/servicoRoutes.js";
    import clienteRoutes from "./routes/clienteRoutes.js";
    import agendamentoRoutes from "./routes/agendamentoRoutes.js";
    import { tratarErros } from "./middlewares/erros.js";
    
    const app = express();
    const PORT = process.env.PORT || 3000;

    app.use(cors());
    app.use(express.json());
    app.use(express.static('public'));

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    app.use("/servicos", servicoRoutes);
    app.use("/clientes", clienteRoutes);
    app.use("/agendamentos", agendamentoRoutes);
    app.use(tratarErros);

    app.listen(PORT, () => {
        console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
