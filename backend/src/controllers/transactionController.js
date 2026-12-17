import Device from "../models/Device.js";
import mongoose from "mongoose";
import Employee from "../models/Employee.js";
import Asset from "../models/Asset.js";
import Transaction from "../models/Transaction.js";
import { publishTransactionResult } from "./scanStatusController.js";

const DUPLICATE_SCAN_WINDOW = 5000;

export const processScan = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { employeeTag, assetTag } = req.body;

    if (
      typeof employeeTag !== "string" ||
      typeof assetTag !== "string" ||
      !employeeTag.trim() ||
      !assetTag.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Employee and asset RFID tags are required",
      });
    }

    let result;

    await session.withTransaction(async () => {
      const employee = await Employee.findOne({
        rfidTag: employeeTag.trim().toUpperCase(),
        status: "active",
      }).session(session);

      if (!employee) {
        throw Object.assign(
          new Error("Invalid or inactive employee"),
          { status: 404 }
        );
      }

      const asset = await Asset.findOne({
        rfidTag: assetTag.trim().toUpperCase(),
      }).session(session);

      if (!asset) {
        throw Object.assign(
          new Error("Asset not registered"),
          { status: 404 }
        );
      }

      // Prevent duplicate RFID transactions
const recentTransaction = await Transaction.findOne({
  employee: employee._id,
  asset: asset._id,
  timestamp: {
    $gte: new Date(Date.now() - DUPLICATE_SCAN_WINDOW),
  },
}).session(session);

if (recentTransaction) {
  throw Object.assign(
    new Error("Duplicate scan detected. Please wait 5 seconds."),
    { status: 409 }
  );
}

      let type;
      let dueDate = null;

      if (asset.status === "available") {
        type = "borrow";

        dueDate = new Date(
          Date.now() + 24 * 60 * 60 * 1000
        );

        asset.status = "borrowed";
        asset.currentHolder = employee._id;
        asset.borrowedAt = new Date();
        asset.dueDate = dueDate;

      } else if (asset.status === "borrowed") {

        if (
          String(asset.currentHolder) !==
          String(employee._id)
        ) {
          throw Object.assign(
            new Error("Asset is borrowed by another employee"),
            { status: 409 }
          );
        }

        type = "return";

        asset.status = "available";
        asset.currentHolder = null;
        asset.borrowedAt = null;
        asset.dueDate = null;

      } else {
        throw Object.assign(
          new Error("Asset is unavailable"),
          { status: 409 }
        );
      }

      await asset.save({ session });

      const [transaction] = await Transaction.create(
        [{
          employee: employee._id,
          asset: asset._id,
          type,
          source: req.device ? "rfid" : "simulation",
          device: req.device?._id || null,
          dueDate,
        }],
        { session }
      );

      // Update IoT device statistics
if (req.device) {
  await Device.findByIdAndUpdate(
    req.device._id,
    {
      $inc: {
        totalScans: 1,
      },
      $set: {
        lastSeen: new Date(),
        ipAddress: req.ip,
      },
    },
    { session }
  );
}
      result = {
        type,
        employee: employee.name,
        asset: asset.name,
        status: asset.status,
        transaction,
      };
    });

    req.app.get("io").emit("dashboard:update");
    publishTransactionResult(
  req,
  result,
  result.type === "borrow"
    ? "Asset borrowed successfully"
    : "Asset returned successfully",
  true
);

    res.status(200).json({
      success: true,
      message: result.type === "borrow"
        ? "Asset borrowed successfully"
        : "Asset returned successfully",
      data: result,
    });

  } catch (error) {
  const message = error.status
    ? error.message
    : "Transaction processing failed";

  publishTransactionResult(
    req,
    null,
    message,
    false
  );

  res.status(error.status || 500).json({
    success: false,
    message,
  });

  console.error(error.message);

  } finally {
    await session.endSession();
  }
};

export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate("employee", "employeeId name department")
      .populate("asset", "assetId name category")
      .populate("device", "deviceId name")
      .sort({ timestamp: -1 })
      .limit(500);

    res.json({
      success: true,
      count: transactions.length,
      data: transactions,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve transactions",
    });
  }
};