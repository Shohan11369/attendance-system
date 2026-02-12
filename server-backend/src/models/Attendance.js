import mongoose from "mongoose";

const AttendanceSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    type: { type: String, enum: ["IN", "OUT"], required: true },
    camera: { type: String, default: "Unknown" }, 
    confidence: { type: Number, default: 0 },
    at: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model("Attendance", AttendanceSchema);