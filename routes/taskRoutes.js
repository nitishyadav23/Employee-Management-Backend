import express from 'express';
import { acceptTask, assignTask, completeTask, getAllTasks, getEmployeeTask, rejectTask, respondToTask, updateProgress } from '../controllers/taskControllers.js';
import protectAdmin from '../middleware/protectAdmin.js';
import verifyToken from '../middleware/verifyToken.js';

const router = express.Router();

router.get("/",protectAdmin, getAllTasks);
router.get("/employee", verifyToken, getEmployeeTask);
router.post('/',protectAdmin,assignTask);
router.post('/accept-task/:taskId/:employeeId', verifyToken, acceptTask);
router.post('/reject-task/:taskId/:employeeId', verifyToken, rejectTask);
router.post('/complete-task/:taskId/:employeeId', verifyToken, completeTask);
router.put("/update-progress/:taskId/:employeeId", verifyToken, updateProgress);
router.patch("/:taskId/respond", verifyToken, respondToTask);

export default router;
