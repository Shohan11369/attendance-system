import Attendance from "../models/Attendance.js";
import Employee from "../models/Employee.js";
import { sendTelegramMessage } from "./telegramController.js";

// ১. সব অ্যাটেনডেন্স লগ দেখার জন্য (Admin Dashboard)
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

// ২. ড্যাশবোর্ডের সামারি স্ট্যাটাস (Today's Stats)
export async function getTodayStats(req, res, next) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const totalLogs = await Attendance.countDocuments({ at: { $gte: today } });
    const uniquePresent = await Attendance.distinct("employee", { at: { $gte: today } });
    
    res.json({ totalLogs, uniquePresent: uniquePresent.length });
  } catch (err) { 
    next(err); 
  }
}

// ৩. অটো ইন/আউট লজিক (Dine ekbar IN ebong ekbar OUT)
export async function autoMarkAttendance(req, res, next) {
  try {
    const { employeeId, camera, confidence } = req.body;

    // এমপ্লয়ি চেক
    const emp = await Employee.findOne({ employeeId });
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    // আজকের দিনের সময় সেট করা (Start of the day 00:00:00)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // আজকের দিনে এই এমপ্লয়ি কয়বার স্ক্যান করেছে তা চেক করা
    const todayLogs = await Attendance.find({
      employee: emp._id,
      at: { $gte: todayStart, $lte: todayEnd }
    }).sort({ at: 1 });

    let type = "";

    // --- লজিক গেট ---
    if (todayLogs.length === 0) {
      // যদি আজ কোনো রেকর্ড না থাকে, তবে প্রথম স্ক্যান হবে "IN"
      type = "IN";
    } 
    else if (todayLogs.length === 1) {
      // যদি অলরেডি একটি রেকর্ড (IN) থাকে, তবে দ্বিতীয় স্ক্যান হবে "OUT"
      
      // সিকিউরিটি চেক: IN হওয়ার অন্তত ১ মিনিট পর OUT হতে পারবে
      const firstScanTime = new Date(todayLogs[0].at).getTime();
      if (Date.now() - firstScanTime < 60000) {
        return res.status(429).json({ message: "You just clocked IN. Wait 1 minute to clock OUT." });
      }
      
      type = "OUT";
    } 
    else {
      // যদি অলরেডি ২ বার (IN & OUT) হয়ে গিয়ে থাকে, তবে আর এন্ট্রি নিবে না
      return res.status(400).json({ 
        message: "Attendance already completed for today (IN & OUT recorded)." 
      });
    }

    // ডাটাবেসে সেভ করা
    const doc = await Attendance.create({
      employee: emp._id,
      type,
      camera: camera || "Face-Scanner",
      confidence: Number(confidence || 0),
      at: new Date(),
    });

    // টেলিগ্রাম নোটিফিকেশন পাঠানো
    const msg = `✅ <b>Attendance ${type}</b>\n👤 ${emp.name} (${emp.employeeId})\n🎯 Confidence: ${(confidence * 100).toFixed(2)}%`;
    sendTelegramMessage(msg);

    // সাকসেস রেসপন্স
    res.json({ 
      success: true, 
      type, 
      name: emp.name,
      message: `${type} successful!` 
    });

  } catch (err) { 
    next(err); 
  }
}