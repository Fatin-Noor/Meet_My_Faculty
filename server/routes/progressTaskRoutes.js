import { Router } from 'express';
import { protect, allowRoles } from '../middlewares/authMiddleware.js';
import { listProgressTasks, createProgressTask, updateProgressTask } from '../controllers/progressTaskController.js';
const router = Router();
router.get('/', protect, listProgressTasks);
router.post('/', protect, allowRoles('faculty'), createProgressTask);
router.patch('/:id', protect, updateProgressTask);
export default router;
