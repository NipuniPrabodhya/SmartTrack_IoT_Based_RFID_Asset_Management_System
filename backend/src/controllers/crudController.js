import Employee from "../models/Employee.js";
import Asset from "../models/Asset.js";

export const createCrudController = (Model, allowedFields) => {

  const handleError = (res, error) => {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate record or RFID tag",
      });
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  };

  const getAllowedData = (body) =>
    Object.fromEntries(
      allowedFields
        .filter((field) => body[field] !== undefined)
        .map((field) => [field, body[field]])
    );

  const checkRFID = async (rfidTag) => {
    if (!rfidTag) return false;

    const OtherModel = Model === Employee ? Asset : Employee;

    return Boolean(
      await OtherModel.exists({
        rfidTag: rfidTag.trim().toUpperCase(),
      })
    );
  };

  // Get all records
  const getAll = async (req, res) => {
    try {
      const records = await Model.find().sort({
        createdAt: -1,
      });

      res.json({
        success: true,
        count: records.length,
        data: records,
      });
    } catch (error) {
      handleError(res, error);
    }
  };

  // Get single record
  const getById = async (req, res) => {
    try {
      const record = await Model.findById(req.params.id);

      if (!record) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      res.json({
        success: true,
        data: record,
      });
    } catch (error) {
      handleError(res, error);
    }
  };

  // Create record
  const create = async (req, res) => {
    try {
      const data = getAllowedData(req.body);

      if (await checkRFID(data.rfidTag)) {
        return res.status(409).json({
          success: false,
          message: "RFID tag already assigned",
        });
      }

      const record = await Model.create(data);

      res.status(201).json({
        success: true,
        message: "Record created successfully",
        data: record,
      });
    } catch (error) {
      handleError(res, error);
    }
  };

  // Update record
  const update = async (req, res) => {
    try {
      const data = getAllowedData(req.body);

      if (await checkRFID(data.rfidTag)) {
        return res.status(409).json({
          success: false,
          message: "RFID tag already assigned",
        });
      }

      const record = await Model.findByIdAndUpdate(
        req.params.id,
        data,
        {
          new: true,
          runValidators: true,
        }
      );

      if (!record) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      res.json({
        success: true,
        message: "Record updated successfully",
        data: record,
      });
    } catch (error) {
      handleError(res, error);
    }
  };

  // Soft delete record
  const remove = async (req, res) => {
    try {
      const record = await Model.findById(req.params.id);

      if (!record) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      if (Model === Asset) {
        if (record.status === "borrowed") {
          return res.status(409).json({
            success: false,
            message: "Borrowed assets cannot be retired",
          });
        }

        record.status = "retired";
      } else {
        const borrowedAsset = await Asset.exists({
          currentHolder: record._id,
          status: "borrowed",
        });

        if (borrowedAsset) {
          return res.status(409).json({
            success: false,
            message: "Employee has borrowed assets",
          });
        }

        record.status = "inactive";
      }

      await record.save();

      res.json({
        success: true,
        message: "Record deactivated successfully",
      });
    } catch (error) {
      handleError(res, error);
    }
  };

  return { getAll, getById, create, update, remove };
};