import express from "express";

import {
  getDevices,
  createDevice,
  heartbeat,
} from "../controllers/deviceController.js";

import { processScan } from "../controllers/transactionController.js";
import { protect } from "../middleware/authMiddleware.js";
import { protectDevice } from "../middleware/deviceMiddleware.js";

const router = express.Router();

router.get("/", protect, getDevices);
router.post("/", protect, createDevice);

router.post("/heartbeat", protectDevice, heartbeat);
router.post("/scan", protectDevice, processScan);

export default router;