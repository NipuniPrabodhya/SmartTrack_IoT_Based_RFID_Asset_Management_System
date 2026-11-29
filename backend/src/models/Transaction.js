import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Asset",
      required: true,
    },
    type: {
      type: String,
      enum: ["borrow", "return"],
      required: true,
    },
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      default: null,
    },
    source: {
      type: String,
      enum: ["rfid", "simulation", "manual"],
      default: "simulation",
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

transactionSchema.index({ asset: 1, timestamp: -1 });
transactionSchema.index({ employee: 1, timestamp: -1 });

export default mongoose.model(
  "Transaction",
  transactionSchema
);