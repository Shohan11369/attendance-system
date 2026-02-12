import express from "express";
import { 
    getLogs, 
    autoMarkAttendance, 
    getTodayStats 
} from "../controllers/attendanceController.js";

const router = express.Router();

router.get("/logs", getLogs);
router.get("/stats", getTodayStats); 
router.post("/auto-mark", autoMarkAttendance);

export default router;