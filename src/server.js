    import "dotenv/config";
    import express from "express";
    import cors from "cors";
    import servicoRoutes from "./routes/servicoRoutes.js";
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
    app.use(tratarErros);

    app.listen(PORT, () => {
        console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
