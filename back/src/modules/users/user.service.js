import * as repository from "./user.repository.js";
import prisma from "../../config/prisma.js";
import { hashPassword } from "../../utils/password.js";
import AppError from "../../core/error.js";

export const getProfile = async (userId) => {
  const user = await repository.findById(userId);
  if (!user) throw new AppError("Usuario não encontrado", 404);
  return user;
};

export const updateProfile = async (userId, { name, email, password }) => {
  const updateData = {};

  if (name !== undefined) {
    updateData.name = name.trim();
  }

  if (email !== undefined) {
    const existing = await prisma.user.findFirst({
      where: { email, id: { not: userId } },
      select: { id: true },
    });
    if (existing) {
      throw new AppError("Email já está em uso", 400);
    }
    updateData.email = email;
  }

  if (password !== undefined) {
    updateData.password = await hashPassword(password);
  }

  if (Object.keys(updateData).length === 0) {
    throw new AppError("Nenhum campo válido enviado para atualização", 400);
  }

  return repository.update(userId, updateData);
};
