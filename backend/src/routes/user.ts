import { Router, Request } from 'express';
import { validateTelegramAuth } from '../middleware/telegram';
import { User } from '../models/User';

interface AuthRequest extends Request {
  user?: { telegramId: number };
}

const router = Router();

router.get('/profile', validateTelegramAuth, async (req: AuthRequest, res) => {
  const { telegramId } = req.user!;
  const user = await User.findById(telegramId);
  if (!user) return res.status(404).json({});
  res.json(user.data);
});

router.put('/profile', validateTelegramAuth, async (req: AuthRequest, res) => {
  const { telegramId } = req.user!;
  const user = await User.findById(telegramId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  await user.updateProfile(req.body);
  res.json({ success: true });
});

export default router;
