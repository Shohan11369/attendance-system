import express from "express";
import {
  createEmployee,
  getEmployees,
  addDescriptor, // বানানের দিকে খেয়াল রাখুন
} from "../controllers/employeeController.js";

const router = express.Router();

router.post("/", createEmployee);
router.get("/", getEmployees);
router.post("/:employeeId/descriptors", addDescriptor);

export default router;
