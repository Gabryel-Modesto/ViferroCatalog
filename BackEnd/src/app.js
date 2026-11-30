import express from "express";

import notfound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";

import healtRoutes from "./routes/healt.routes.js";
import regionRoutes from "./routes/region.routes.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Viferro Catalog API is running!");
});

// ROTAS
app.use("/api", healtRoutes);
app.use("/api/regions", regionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// TRATAMENTO DE ERROS
app.use(notfound);
app.use(errorHandler);

export default app;
