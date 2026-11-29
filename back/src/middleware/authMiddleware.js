import { verifyToken } from "../utils/jwt.js";
import AppError from "../core/error.js";

const respondUnauthorized = (req, next, message) => {
  const err = new AppError(message, 401);
  if (req.readable && !req.complete) {
    req.resume();
    req.once("end", () => next(err));
    return;
  }
  next(err);
};

export default (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return respondUnauthorized(req, next, "Token não fornecido");
    }
    req.user = verifyToken(token);
    req.userId = req.user.id;
    next();
  } catch {
    respondUnauthorized(req, next, "Token inválido");
  }
};
