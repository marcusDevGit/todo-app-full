import * as listService from "./list.service.js";
import { success } from "../../core/responses.js";

export const create = async (req, res, next) => {
  try {
    const newList = await listService.create(req.body.name, req.userId);
    success(res, newList, "Lista criada com sucesso", 201);
  } catch (error) {
    next(error);
  }
};

export const getAll = async (req, res, next) => {
  try {
    const lists = await listService.getAll(req.userId);
    success(res, lists);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const list = await listService.getById(req.params.id, req.userId);
    success(res, list);
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const updatedList = await listService.update(
      req.params.id,
      req.body.name,
      req.userId,
    );
    success(res, updatedList, "Lista atualizada com sucesso");
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await listService.remove(req.params.id, req.userId);
    success(res, null, "Lista excluída com sucesso");
  } catch (error) {
    next(error);
  }
};
