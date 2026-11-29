const defaultOrigins = ["http://localhost:5173"];

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean)
  : defaultOrigins;

export const corsOptions = {
  origin: (origin, callback) => {
    // Permite requisições sem Origin (ex: curl, Postman, Supertest, server-to-server)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origem não permitida pelo CORS"));
  },
  credentials: true,
};
