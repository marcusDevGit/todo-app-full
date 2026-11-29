import pkg from "jsonwebtoken";
const { sign, verify } = pkg;

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET não configurado nas variáveis de ambiente");
  }
  return secret;
};

export const generateToken = (payload) =>
  sign(payload, getJwtSecret(), { expiresIn: "1d" });

export const verifyToken = (token) => verify(token, getJwtSecret());
