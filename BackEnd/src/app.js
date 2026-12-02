import express from "express";

import notfound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";

import healtRoutes from "./routes/healt.routes.js";
import regionRoutes from "./routes/region.routes.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import contractRoutes from "./routes/contract.routes.js";
import productRoutes from "./routes/product.routes.js";
import companyRoutes from "./routes/company.routes.js";

const app = express();

// MIDDLEWARES GLOBAIS
app.use(express.json());

// ROTA PRINCIPAL
app.get("/", (req, res) => {
  res.send("Viferro Catalog API is running!");
});

// ROTAS DA API
app.use("/api", healtRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/regions", regionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/products", productRoutes);
app.use("/api/companies", companyRoutes);


// TRATAMENTO DE ERROS
app.use(notfound);
app.use(errorHandler);

export default app;
