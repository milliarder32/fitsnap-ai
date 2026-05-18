import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';

export async function validateTelegramAuth(req: Request & { user?: any }, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization as string | undefined;
    let telegramId = 1;

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.replace('Bearer ', '').trim();
      const parsed = Number(token);
      if (!Number.isNaN(parsed) && parsed > 0) {
        telegramId = parsed;
      }
    }

    req.user = { telegramId };
    let user = await User.findById(telegramId);
    if (!user) {
      await User.findOrCreate(telegramId, 'Local User');
    }

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}
