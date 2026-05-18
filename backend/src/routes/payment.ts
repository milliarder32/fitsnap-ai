import { Router } from 'express';
import { validateTelegramAuth } from '../middleware/telegram';

const router = Router();

router.post('/stars', validateTelegramAuth, async (req, res) => {
  // This is a stub for Telegram Stars payment handling
  res.json({ success: true });
});

export default router;
