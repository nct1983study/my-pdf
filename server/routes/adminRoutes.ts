import express from 'express';
import { getStats } from '../controllers/adminController.js';
import { authenticate, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/stats', authenticate, isAdmin, getStats);

export default router;
