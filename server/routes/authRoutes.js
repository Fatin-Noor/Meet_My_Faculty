import { Router } from 'express';
import { handle } from '../controllers/authenticationController.js';
import { protect } from '../middlewares/authMiddleware.js';
const router = Router();
router.post('/signup', handle('signup', 201));
router.post('/login', handle('academicLogin'));
router.get('/me', protect, handle('currentUser'));
export default router;
