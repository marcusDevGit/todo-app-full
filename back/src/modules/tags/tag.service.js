import prisma from "../../config/prisma.js";
import AppError from "../../core/error.js";

const colors = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#8b5cf6",
  "#ec4899",
  "#6672d6",
  "#c676b9",
  "#d6d566",
  "#ffafa3",
  "#3d0338",
];

const parseTagId = (id) => {
  const parsed = Number.parseInt(id, 10);
  if (Number.isNaN(parsed) || parsed <= 0) {
    throw new AppError("ID da tag inválido", 400);
  }
  return parsed;
};

export const create = async (userId, { name, color }) => {
  const cleanName = name?.trim();
  if (!cleanName) {
    throw new AppError("Nome da tag é obrigatório", 400);
  }

  const existing = await prisma.tag.findFirst({
    where: { name: cleanName, userId },
  });
  if (existing) {
    throw new AppError("Tag já existe", 400);
  }

  const resolvedColor =
    color || colors[Math.floor(Math.random() * colors.length)];

  return prisma.tag.create({
    data: { name: cleanName, color: resolvedColor, userId },
  });
};

export const getAll = (userId) =>
  prisma.tag.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });

export const update = async (id, userId, { name, color }) => {
  const tagId = parseTagId(id);
  const existing = await prisma.tag.findFirst({
    where: { id: tagId, userId },
  });
  if (!existing) {
    throw new AppError("Tag não encontrada", 404);
  }

  return prisma.tag.update({
    where: { id: tagId },
    data: {
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(color !== undefined ? { color } : {}),
    },
  });
};

export const remove = async (id, userId) => {
  const tagId = parseTagId(id);
  const existing = await prisma.tag.findFirst({
    where: { id: tagId, userId },
  });
  if (!existing) {
    throw new AppError("Tag não encontrada", 404);
  }

  return prisma.tag.delete({ where: { id: tagId } });
};
