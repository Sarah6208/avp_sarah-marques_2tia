import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";
import { tratarErro, rotaNaoEncontrada } from "./middleware/erros.js";
import authRoutes from "./routes/authRoutes.js";
import racasRoutes from "./routes/racasRoutes.js";

const app = express();

app.use(express.json({ limit: "32kb" }));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
  res.json({
    mensagem: "API funcionando.",
    projeto: "Catálogo de raças de cachorro"
  });
});

app.use("/auth", authRoutes);
app.use("/racas", racasRoutes);
app.use(rotaNaoEncontrada);
app.use(tratarErro);

export default app;
