import crypto from "node:crypto";
import Device from "../models/Device.js";

export const getDevices = async (req, res) => {
  try {
    const devices = await Device.find()
      .sort({ createdAt: -1 })
      .lean();

    const data = devices.map((device) => ({
      ...device,
      status:
        device.enabled &&
        device.lastSeen &&
        Date.now() - new Date(device.lastSeen).getTime() < 60000
          ? "online"
          : "offline",
    }));

    res.json({
      success: true,
      data,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve devices",
    });
  }
};

export const createDevice = async (req, res) => {
  try {
    const { deviceId, name, location } = req.body;

    const apiKey = crypto.randomBytes(32).toString("hex");

    const apiKeyHash = crypto
      .createHash("sha256")
      .update(apiKey)
      .digest("hex");

    const device = await Device.create({
      deviceId,
      name,
      location,
      apiKeyHash,
    });

    res.status(201).json({
      success: true,
      message: "Device registered successfully",
      data: {
        id: device._id,
        deviceId: device.deviceId,
        name: device.name,
        location: device.location,
        apiKey,
      },
    });

  } catch (error) {
    res.status(error.code === 11000 ? 409 : 400).json({
      success: false,
      message: "Invalid or duplicate device information",
    });
  }
};

export const heartbeat = async (req, res) => {
  try {
    await Device.findByIdAndUpdate(req.device._id, {
      lastSeen: new Date(),
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      message: "Heartbeat received",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Heartbeat failed",
    });
  }
};