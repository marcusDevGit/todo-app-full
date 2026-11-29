import * as service from "./tag.service.js";
import { success } from "../../core/responses.js";

export const getAll = async (req, res, next) => {
  try {
    const tags = await service.getAll(req.userId);
    success(res, tags);
  } catch (error) {
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const tag = await service.create(req.userId, req.body);
    success(res, tag, "Tag criada com sucesso", 201);
  } catch (error) {
    next(error);
  }
};

export const del = async (req, res, next) => {
  try {
    await service.remove(req.params.id, req.userId);
    success(res, null, "Tag excluída com sucesso");
  } catch (error) {
    next(error);
  }
};
