import { Router, Request } from 'express';
import multer from 'multer';
import { analyzeFoodPhoto } from '../utils/openai';
import { User } from '../models/User';
import { dbRun } from '../database';
import { validateTelegramAuth } from '../middleware/telegram';

interface AuthRequest extends Request {
  user?: { telegramId: number };
}

const router = Router();
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Analyze food photo
router.post('/analyze', validateTelegramAuth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No photo provided' });
    }

    const imageBase64 = req.file.buffer.toString('base64');
    const analysis = await analyzeFoodPhoto(imageBase64);
    
    res.json(analysis);
  } catch (error) {
    console.error('Food analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze photo' });
  }
});

// Save food entry
router.post('/entry', validateTelegramAuth, async (req: AuthRequest, res) => {
  try {
    const { telegramId } = req.user!;
    const { foodName, calories, protein, carbs, fat, confidence } = req.body;

    await dbRun(
      `INSERT INTO food_entries (telegram_id, food_name, calories, protein, carbs, fat, confidence)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [telegramId, foodName, calories, protein, carbs, fat, confidence]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Save food entry error:', error);
    res.status(500).json({ error: 'Failed to save food entry' });
  }
});

// Get user's food history
router.get('/history/:days?', validateTelegramAuth, async (req: AuthRequest, res) => {
  try {
    const { telegramId } = req.user!;
    const days = parseInt(req.params.days || '7');
    
    const user = await User.findById(telegramId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (days === 1) {
      // Today's entries
      const todayCalories = await user.getTodayCalories();
      const todayMacros = await user.getTodayMacros();
      
      res.json({
        calories: todayCalories,
        macros: todayMacros,
        goal: user.data.daily_calories,
        progress: Math.round((todayCalories / user.data.daily_calories) * 100)
      });
    } else {
      // Weekly stats
      const weeklyStats = await user.getWeeklyStats();
      res.json(weeklyStats);
    }
  } catch (error) {
    console.error('Get food history error:', error);
    res.status(500).json({ error: 'Failed to get food history' });
  }
});

export default router;
