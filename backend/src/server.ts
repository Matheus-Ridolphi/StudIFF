import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth.js";
import disciplineRoutes from "./routes/disciplines.js";
import questionRoutes from "./routes/questions.js";
import requestRoutes from "./routes/requests.js";
import slotRoutes from "./routes/slots.js";
import userRoutes from "./routes/users.js";
import { seedDatabase } from "./lib/seed.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3333);

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "StudIFF API funcionando." });
});

app.use("/api/auth", authRoutes);
app.use("/api/disciplines", disciplineRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/users", userRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Rota não encontrada." });
});

seedDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`StudIFF API rodando em http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Erro ao iniciar o banco JSON:", error);
    process.exit(1);
  });
