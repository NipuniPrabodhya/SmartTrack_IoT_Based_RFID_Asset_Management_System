import mongoose from "mongoose";

const deviceSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    deviceType: {
      type: String,
      default: "ESP32-RC522",
    },
    firmwareVersion: {
      type: String,
      default: "1.0.0",
    },
    lastSeen: {
      type: Date,
      default: null,
    },
    ipAddress: {
      type: String,
      default: "",
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    totalScans: {
      type: Number,
      default: 0,
      min: 0,
    },
    apiKeyHash: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Device", deviceSchema);