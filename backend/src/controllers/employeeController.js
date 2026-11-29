import Employee from "../models/Employee.js";
import { createCrudController } from "./crudController.js";

export const {
  getAll,
  getById,
  create,
  update,
  remove,
} = createCrudController(Employee, [
  "employeeId",
  "name",
  "email",
  "department",
  "rfidTag",
]);