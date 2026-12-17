
import express from "express";

import {
  getDevices,
  createDevice,
  heartbeat,
} from "../controllers/deviceController.js";

import {
  getScanStatus,
  updateScanStatus,
} from "../controllers/scanStatusController.js";

import { processScan } from "../controllers/transactionController.js";
import { protect } from "../middleware/authMiddleware.js";
import { protectDevice } from "../middleware/deviceMiddleware.js";

const router = express.Router();

// Device management
router.get("/", protect, getDevices);
router.post("/", protect, createDevice);

// Live RFID scanning status
router.get("/scan-status", protect, getScanStatus);
router.post("/scan-status", protectDevice, updateScanStatus);

// Physical IoT device operations
router.post("/heartbeat", protectDevice, heartbeat);
router.post("/scan", protectDevice, processScan);

export default router;
