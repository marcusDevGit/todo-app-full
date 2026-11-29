import express from "express";
import cors from "cors";
import { corsOptions } from "./config/cors.js";
import errorHandler from "./middleware/errorHandler.js";
import routes from "./routes/index.js";
import { swaggerUi, swaggerSpec } from "./config/swagger.js";

try {
  process.loadEnvFile(process.env.NODE_ENV === "test" ? ".env.test" : ".env");
} catch {
  // Variáveis de ambiente podem vir diretamente do sistema/container
}

const app = express();
app.use(cors(corsOptions));
app.use(express.json());

// Swagger Documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: ".swagger-ui .topbar { display: none }",
    customSiteTitle: "To-Do App API Docs",
  }),
);

app.use("/api", routes);
app.use(errorHandler);

export default app;
