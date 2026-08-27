import express from 'express';
import {
  getPaystackConfig,
  initializeTransaction,
  verifyTransaction,
  handleWebhook
} from '../controllers/paystackController.js';

const router = express.Router();

// Configuration
router.get('/config', getPaystackConfig);

// Transaction flows
router.post('/initialize', initializeTransaction);
router.get('/verify/:reference', verifyTransaction);

// Webhook
router.post('/webhook', handleWebhook);

export default router;
