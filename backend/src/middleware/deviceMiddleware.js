import crypto from "node:crypto";
import Device from "../models/Device.js";

export const protectDevice = async (req, res, next) => {
  try {
    const deviceId = req.headers["x-device-id"];
    const apiKey = req.headers["x-api-key"];

    if (!deviceId || !apiKey) {
      return res.status(401).json({
        success: false,
        message: "Device credentials required",
      });
    }

    const apiKeyHash = crypto
      .createHash("sha256")
      .update(apiKey)
      .digest("hex");

    const device = await Device.findOne({
      deviceId,
      apiKeyHash,
      enabled: true,
    });

    if (!device) {
      return res.status(401).json({
        success: false,
        message: "Invalid device credentials",
      });
    }

    req.device = device;

    next();

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Device authentication failed",
    });
  }
};