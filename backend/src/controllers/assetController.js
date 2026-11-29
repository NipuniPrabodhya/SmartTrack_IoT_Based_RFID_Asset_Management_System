import Asset from "../models/Asset.js";
import { createCrudController } from "./crudController.js";

export const {
  getAll,
  getById,
  create,
  update,
  remove,
} = createCrudController(Asset, [
  "assetId",
  "name",
  "category",
  "description",
  "rfidTag",
  "location",
]);