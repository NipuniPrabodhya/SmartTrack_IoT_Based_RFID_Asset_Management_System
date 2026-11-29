import Asset from "../models/Asset.js";
import Employee from "../models/Employee.js";
import Transaction from "../models/Transaction.js";
import Device from "../models/Device.js";

export const getDashboard = async (req, res) => {
  try {
    const [
      totalAssets,
      availableAssets,
      borrowedAssets,
      overdueAssets,
      maintenanceAssets,
      totalEmployees,
      totalDevices,
      onlineDevices,
      totalTransactions,
      recentTransactions,
    ] = await Promise.all([
      Asset.countDocuments({
        status: { $ne: "retired" },
      }),

      Asset.countDocuments({
        status: "available",
      }),

      Asset.countDocuments({
        status: "borrowed",
      }),

      Asset.countDocuments({
        status: "borrowed",
        dueDate: { $lt: new Date() },
      }),

      Asset.countDocuments({
        status: "maintenance",
      }),

      Employee.countDocuments({
        status: "active",
      }),

      Device.countDocuments({
        enabled: true,
      }),

      Device.countDocuments({
        enabled: true,
        lastSeen: {
          $gte: new Date(Date.now() - 60000),
        },
      }),

      Transaction.countDocuments(),

      Transaction.find()
        .populate("employee", "name employeeId")
        .populate("asset", "name assetId")
        .sort({ timestamp: -1 })
        .limit(10),
    ]);

    res.json({
      success: true,
      data: {
        totalAssets,
        availableAssets,
        borrowedAssets,
        overdueAssets,
        maintenanceAssets,
        totalEmployees,
        totalDevices,
        onlineDevices,
        totalTransactions,
        recentTransactions,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load dashboard data",
    });
  }
};