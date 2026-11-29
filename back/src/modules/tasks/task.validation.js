import { body } from "express-validator";

const validateNullableInt = (value, fieldName) => {
  if (value === null) return true;
  if (!Number.isInteger(value)) {
    throw new Error(`${fieldName} deve ser um número inteiro ou nulo`);
  }
  return true;
};

export const createTask = [
  body("title")
    .notEmpty()
    .withMessage("Título é obrigatório")
    .isLength({ max: 255 })
    .withMessage("Título muito longo"),
  body("description")
    .optional({ values: "null" })
    .isLength({ max: 1000 })
    .withMessage("Descrição muito longa"),
  body("dueDate")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("Data deve estar no formato ISO8601"),
  body("reminderDate")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("Data de lembrete deve estar no formato ISO8601"),
  body("status")
    .optional()
    .isIn(["pending", "in_progress", "completed"])
    .withMessage("Status inválido"),
  body("priority")
    .optional()
    .isInt({ min: 0, max: 3 })
    .withMessage("Prioridade deve ser entre 0 e 3"),
  body("tags").optional().isArray().withMessage("Tags deve ser um array"),
  body("tags.*").optional().isString().withMessage("Tag deve ser string"),
  body("listId")
    .optional()
    .custom((value) => validateNullableInt(value, "listId")),
];

export const updateTask = [
  body("title")
    .optional()
    .notEmpty()
    .withMessage("Título não pode ser vazio")
    .isLength({ max: 255 })
    .withMessage("Título muito longo"),
  body("description")
    .optional({ values: "null" })
    .isLength({ max: 1000 })
    .withMessage("Descrição muito longa"),
  body("dueDate")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("Data deve estar no formato ISO8601"),
  body("reminderDate")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("Data de lembrete deve estar no formato ISO8601"),
  body("status")
    .optional()
    .isIn(["pending", "in_progress", "completed"])
    .withMessage("Status inválido"),
  body("priority")
    .optional()
    .isInt({ min: 0, max: 3 })
    .withMessage("Prioridade deve ser entre 0 e 3"),
  body("listId")
    .optional()
    .custom((value) => validateNullableInt(value, "listId")),
];
