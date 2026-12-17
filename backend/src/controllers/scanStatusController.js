
import Employee from "../models/Employee.js";
import Asset from "../models/Asset.js";

// Store current scanning status for each device
const scanSessions = new Map();

const SCAN_TIMEOUT = 15000;

// Retrieve current station status
export const getScanStatus = (req, res) => {
  const now = Date.now();

  const data = Array.from(scanSessions.values()).map(
    (session) => {
      if (
        session.stage === "waiting_asset" &&
        now >= session.expiresAt
      ) {
        return {
          ...session,
          stage: "timeout",
          message: "Scan session expired",
        };
      }

      return session;
    }
  );

  res.json({
    success: true,
    data,
  });
};

// Receive physical RFID scanning events
export const updateScanStatus = async (req, res) => {
  try {
    const { stage, uid } = req.body;
    const deviceId = req.device.deviceId;

    const allowedStages = [
      "idle",
      "employee_scanned",
      "asset_scanned",
      "timeout",
      "error",
    ];

    if (!allowedStages.includes(stage)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scanning stage",
      });
    }

    const previous = scanSessions.get(deviceId);

    let status = {
      deviceId,
      deviceName: req.device.name,
      location: req.device.location,
      stage,
      employee: previous?.employee || null,
      asset: previous?.asset || null,
      message: "",
      expiresAt: previous?.expiresAt || null,
      updatedAt: new Date().toISOString(),
    };

    let httpStatus = 200;

    if (stage === "idle") {
      status.employee = null;
      status.asset = null;
      status.expiresAt = null;
      status.message = "Waiting for employee tag";
    }

    if (
      stage === "employee_scanned" ||
      stage === "asset_scanned"
    ) {
      if (
        typeof uid !== "string" ||
        !/^[0-9A-Fa-f]{8,20}$/.test(uid)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid RFID UID",
        });
      }
    }

    // Employee identification
    if (stage === "employee_scanned") {
      const employee = await Employee.findOne({
        rfidTag: uid.toUpperCase(),
        status: "active",
      }).select("employeeId name department rfidTag");

      status.asset = null;

      if (!employee) {
        status.stage = "error";
        status.employee = null;
        status.expiresAt = null;
        status.message = "Invalid or inactive employee";
        httpStatus = 404;
      } else {
        status.employee = employee.toObject();
        status.stage = "waiting_asset";
        status.expiresAt = Date.now() + SCAN_TIMEOUT;
        status.message =
          "Employee identified. Please scan asset tag";
      }
    }

    // Asset identification
    if (stage === "asset_scanned") {
      if (
        previous?.stage !== "waiting_asset" ||
        !previous.employee ||
        Date.now() >= previous.expiresAt
      ) {
        status.stage = "error";
        status.message =
          "Employee scan missing or session expired";
        httpStatus = 409;
      } else {
        const asset = await Asset.findOne({
          rfidTag: uid.toUpperCase(),
        }).select(
          "assetId name category location rfidTag status"
        );

        if (!asset) {
          status.stage = "error";
          status.asset = null;
          status.message = "Asset not registered";
          httpStatus = 404;
        } else {
          status.asset = asset.toObject();
          status.stage = "processing";
          status.message = "Processing transaction";
        }
      }
    }

    // Scan session timeout
    if (stage === "timeout") {
      status.employee = null;
      status.asset = null;
      status.expiresAt = null;
      status.message =
        "Scan session expired. Scan employee again";
    }

    // General scanning error
    if (stage === "error") {
      status.message = "RFID scanning failed";
      status.expiresAt = null;
    }

    // Save current station status
    scanSessions.set(deviceId, status);

    // Broadcast status to authenticated dashboards
    req.app.get("io")?.emit("rfid:status", status);

    res.status(httpStatus).json({
      success: httpStatus === 200,
      message: status.message,
      data: status,
    });

  } catch (error) {
    console.error("RFID status error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update RFID scan status",
    });
  }
};

// Publish actual borrowing or returning result
export const publishTransactionResult = (
  req,
  result,
  message,
  success
) => {
  if (!req.device) return;

  const deviceId = req.device.deviceId;
  const previous = scanSessions.get(deviceId);

  const status = {
    deviceId,
    deviceName: req.device.name,
    location: req.device.location,
    employee: previous?.employee || null,
    asset: previous?.asset || null,
    stage: success
      ? result.type === "borrow"
        ? "borrow_success"
        : "return_success"
      : "error",
    message,
    result: success
      ? {
          type: result.type,
          employee: result.employee,
          asset: result.asset,
          status: result.status,
        }
      : null,
    expiresAt: null,
    updatedAt: new Date().toISOString(),
  };

  scanSessions.set(deviceId, status);

  req.app.get("io")?.emit("rfid:status", status);
};
