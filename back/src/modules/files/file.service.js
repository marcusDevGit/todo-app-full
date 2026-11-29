import fs from "fs/promises";
import path from "path";
import * as repository from "./file.repository.js";
import prisma from "../../config/prisma.js";
import AppError from "../../core/error.js";

const UPLOADS_DIR = path.resolve("src/uploads");

const parsePositiveInt = (value, fieldName = "ID") => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) {
    throw new AppError(`${fieldName} inválido`, 400);
  }
  return parsed;
};

const assertTaskOwnership = async (taskId, userId) => {
  const parsedTaskId = parsePositiveInt(taskId, "ID da tarefa");
  const task = await prisma.task.findFirst({
    where: { id: parsedTaskId, userId },
    select: { id: true },
  });
  if (!task) {
    throw new AppError("Tarefa não encontrada", 404);
  }
  return parsedTaskId;
};

export const uploadFile = async (taskId, userId, file) => {
  if (!file) {
    throw new AppError("Arquivo não enviado", 400);
  }

  const parsedTaskId = await assertTaskOwnership(taskId, userId);

  return repository.create({
    taskId: parsedTaskId,
    filename: file.originalname,
    url: `/uploads/${file.filename}`,
    size: file.size,
    mime: file.mimetype,
  });
};

export const getByTask = async (taskId, userId) => {
  const parsedTaskId = await assertTaskOwnership(taskId, userId);
  return repository.findByTask(parsedTaskId);
};

export const getForDownload = async (id, userId) => {
  const parsedId = parsePositiveInt(id, "ID do arquivo");
  const attachment = await repository.findById(parsedId);

  if (!attachment || attachment.task.userId !== userId) {
    throw new AppError("Arquivo não encontrado", 404);
  }

  const safeFilename = path.basename(attachment.url);
  const absolutePath = path.join(UPLOADS_DIR, safeFilename);
  return { attachment, absolutePath };
};

export const remove = async (id, userId) => {
  const parsedId = parsePositiveInt(id, "ID do arquivo");
  const attachment = await repository.findById(parsedId);

  if (!attachment || attachment.task.userId !== userId) {
    throw new AppError("Arquivo não encontrado", 404);
  }

  await repository.remove(parsedId);

  const safeFilename = path.basename(attachment.url);
  const absolutePath = path.join(UPLOADS_DIR, safeFilename);
  try {
    await fs.unlink(absolutePath);
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
};
