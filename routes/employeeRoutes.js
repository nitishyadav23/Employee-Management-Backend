import express from "express";
import {
  createEmployees,
  loginEmployees,
  updateEmployees,
  deleteEmployees,
  getEmployees,
  getById,
} from "../controllers/employeesControllers.js";
import protectAdmin from "../middleware/protectAdmin.js";
import verifyToken from "../middleware/verifyToken.js";

const router = express.Router();

router.get("/", protectAdmin, getEmployees);
router.get("/me", verifyToken, getById);
router.post("/", protectAdmin, createEmployees); 
router.post("/login", loginEmployees);
router.put("/:id", protectAdmin, updateEmployees);
router.delete("/:id", protectAdmin, deleteEmployees);

export default router;
