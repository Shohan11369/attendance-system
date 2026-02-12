import mongoose from "mongoose";

const EmployeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: "" },

    // face-api descriptor arrays: [[128 nums], [128 nums]...]
    descriptors: { type: [[Number]], default: [] },
  },
  { timestamps: true },
);

export default mongoose.model("Employee", EmployeeSchema);
