import * as repository from "./task.repository.js";
import prisma from "../../config/prisma.js";
import AppError from "../../core/error.js";

const ALLOWED_TASK_FIELDS = [
  "title",
  "description",
  "dueDate",
  "reminderDate",
  "reminderFrequency",
  "reminderTime",
  "status",
  "priority",
  "listId",
  "important",
];

const pickTaskFields = (data) => {
  const picked = {};
  for (const field of ALLOWED_TASK_FIELDS) {
    if (data[field] !== undefined) {
      picked[field] = data[field] === "" ? null : data[field];
    }
  }
  return picked;
};

const parseTaskId = (id) => {
  const parsed = Number.parseInt(id, 10);
  if (Number.isNaN(parsed) || parsed <= 0) {
    throw new AppError("ID da tarefa inválido", 400);
  }
  return parsed;
};

const assertListOwnership = async (listId, userId) => {
  if (listId === null || listId === undefined) return;
  const list = await prisma.list.findFirst({
    where: { id: listId, userId },
    select: { id: true },
  });
  if (!list) {
    throw new AppError("Lista não encontrada ou acesso negado", 404);
  }
};

const resolveUserTags = async (tags, userId) => {
  return Promise.all(
    tags.map(async (tagName) => {
      const cleanName = tagName.trim();
      let tag = await prisma.tag.findFirst({
        where: { name: cleanName, userId },
      });
      if (!tag) {
        tag = await prisma.tag.create({
          data: { name: cleanName, userId },
        });
      }
      return { tagId: tag.id };
    }),
  );
};

export const create = async (userId, data) => {
  const { tags, subtasks } = data;
  const taskData = pickTaskFields(data);

  await assertListOwnership(taskData.listId, userId);

  const task = await prisma.task.create({
    data: {
      ...taskData,
      userId,
      tags: tags
        ? { create: await resolveUserTags(tags, userId) }
        : undefined,
      subtasks: subtasks
        ? {
            create: subtasks.map((st) => ({
              ...pickTaskFields(st),
              userId,
            })),
          }
        : undefined,
    },
    include: { tags: { include: { tag: true } }, subtasks: true },
  });
  return task;
};

export const getAll = (userId) => repository.findByUser(userId);

export const search = (userId, filters) => {
  let tagIds = [];
  if (filters.tagIds) {
    try {
      const parsed = JSON.parse(filters.tagIds);
      if (!Array.isArray(parsed)) throw new Error();
      tagIds = parsed;
    } catch {
      throw new AppError("Formato inválido para tagIds", 400);
    }
  }

  const parsedFilters = {
    title: filters.title || "",
    listId: filters.listId,
    tagIds,
    dueDateFrom: filters.dueDateFrom,
    dueDateTo: filters.dueDateTo,
    priority: filters.priority ? parseInt(filters.priority, 10) : undefined,
    status: filters.status,
  };
  return repository.search(userId, parsedFilters);
};

export const getById = async (id, userId) => {
  const taskId = parseTaskId(id);
  const task = await repository.findById(taskId, userId);
  if (!task) throw new AppError("Tarefa não encontrada", 404);
  return task;
};

export const update = async (id, userId, data) => {
  const taskId = parseTaskId(id);
  await getById(taskId, userId);

  const { tags } = data;
  const taskData = pickTaskFields(data);

  await assertListOwnership(taskData.listId, userId);

  return prisma.task.update({
    where: { id: taskId },
    data: {
      ...taskData,
      tags: tags
        ? {
            deleteMany: {},
            create: await resolveUserTags(tags, userId),
          }
        : undefined,
    },
    include: { tags: { include: { tag: true } }, subtasks: true },
  });
};

export const remove = async (id, userId) => {
  const taskId = parseTaskId(id);
  await getById(taskId, userId);
  return repository.remove(taskId);
};

export const getSubtasks = async (parentId, userId) => {
  const parsedParentId = parseTaskId(parentId);
  await getById(parsedParentId, userId);
  return prisma.task.findMany({
    where: { parentId: parsedParentId, userId },
    include: { tags: { include: { tag: true } } },
  });
};

export const createSubtask = async (parentId, userId, data) => {
  const parsedParentId = parseTaskId(parentId);
  await getById(parsedParentId, userId);
  const subtaskData = pickTaskFields(data);

  return prisma.task.create({
    data: { ...subtaskData, userId, parentId: parsedParentId },
    include: { tags: { include: { tag: true } } },
  });
};
