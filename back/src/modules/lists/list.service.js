import * as listRepository from "./list.repository.js";
import AppError from "../../core/error.js";

const parseListId = (id) => {
  const parsed = Number.parseInt(id, 10);
  if (Number.isNaN(parsed) || parsed <= 0) {
    throw new AppError("ID da lista inválido", 400);
  }
  return parsed;
};

export const create = async (name, userId) => {
  if (!name || name.trim() === "") {
    throw new AppError("Nome da lista é obrigatório", 400);
  }
  return listRepository.create(name.trim(), userId);
};

export const getAll = async (userId) => {
  return listRepository.getAll(userId);
};

export const getById = async (id, userId) => {
  const listId = parseListId(id);
  const list = await listRepository.getById(listId);
  if (!list || list.userId !== userId) {
    throw new AppError("Lista não encontrada ou acesso negado", 404);
  }
  return list;
};

export const update = async (id, name, userId) => {
  if (!name || name.trim() === "") {
    throw new AppError("Nome da lista é obrigatório", 400);
  }
  const listId = parseListId(id);
  await getById(listId, userId);
  return listRepository.update(listId, name.trim());
};

export const remove = async (id, userId) => {
  const listId = parseListId(id);
  await getById(listId, userId);
  return listRepository.remove(listId);
};
