import express from "express";

import {
  processScan,
  getTransactions,
} from "../controllers/transactionController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getTransactions);
router.post("/scan", processScan);

export default router;