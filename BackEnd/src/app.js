import express from "express";
import cors from "cors";

import notfound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";

// ROTAS
import healtRoutes from "./routes/healt.routes.js";
import regionRoutes from "./routes/region.routes.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import contractRoutes from "./routes/contract.routes.js";
import productRoutes from "./routes/product.routes.js";
import companyRoutes from "./routes/company.routes.js";
import contractProductRoutes from "./routes/contractProduct.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import accountRoutes from "./routes/account.routes.js";
import accessRoutes from "./routes/access.routes.js";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Viferro Catalog API is running!");
});

app.use("/api", healtRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/regions", regionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/access", accessRoutes);

app.use("/api/products", productRoutes);
app.use("/api/companies", companyRoutes);

app.use("/api/contracts", contractProductRoutes);
app.use("/api/contracts", contractRoutes);

app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/account", accountRoutes);

app.use(notfound);
app.use(errorHandler);

export default app;
