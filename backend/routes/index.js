import express from 'express';
import authRoutes from './authRoutes.js';
import carRoutes from './carRoutes.js';
import aiRoutes from './aiRoutes.js';
import paystackRoutes from './paystackRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/cars', carRoutes);
router.use('/chat', aiRoutes);
router.use('/ai', aiRoutes);
router.use('/paystack', paystackRoutes);

// Health check endpoint
router.get('/health', (req, res) => res.json({ status: 'ok' }));

export default router;
