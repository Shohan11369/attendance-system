import Employee from "../models/Employee.js";
import Attendance from "../models/Attendance.js";
import { sendTelegramMessage } from "./telegramController.js";

// সব লগ দেখার জন্য
export async function getLogs(req, res, next) {
  try {
    const logs = await Attendance.find()
      .populate("employee", "name employeeId")
      .sort({ at: -1 });
    res.json(logs);
  } catch (err) {
    next(err);
  }
}

// অটো মার্ক (AI logic)
export async function autoMarkAttendance(req, res, next) {
  try {
    const { employeeId, camera, confidence } = req.body;
    const emp = await Employee.findOne({ employeeId });
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    const last = await Attendance.findOne({ employee: emp._id }).sort({
      at: -1,
    });
    const type = last?.type === "IN" ? "OUT" : "IN";

    // Cooldown 30s
    if (last && Date.now() - new Date(last.at).getTime() < 30000) {
      return res.status(429).json({ message: "Wait 30s before next scan" });
    }

    const doc = await Attendance.create({
      employee: emp._id,
      type,
      camera: camera || "Entry-Cam",
      confidence: Number(confidence || 0),
      at: new Date(),
    });

    const msg = `✅ <b>Attendance ${type}</b>\n👤 ${emp.name} (${emp.employeeId})\n🎯 Confidence: ${(confidence * 100).toFixed(2)}%`;
    sendTelegramMessage(msg);

    res.json({ success: true, type, name: emp.name });
  } catch (err) {
    next(err);
  }
}

// ✅ নতুন যোগ করা হয়েছে: আজকের স্ট্যাটাস (Dashboard এর জন্য)
export async function getTodayStats(req, res, next) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalLogs = await Attendance.countDocuments({ at: { $gte: today } });
    const uniquePresent = await Attendance.distinct("employee", {
      at: { $gte: today },
    });

    res.json({
      totalLogs,
      uniquePresent: uniquePresent.length,
    });
  } catch (err) {
    next(err);
  }
}
