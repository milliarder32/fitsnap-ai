import { getDb, dbGet, dbRun, dbAll } from '../database';
import { calculateBMR, calculateDailyCalories } from '../utils/nutrition';

export interface UserData {
  telegram_id: number;
  first_name: string;
  age?: number;
  weight?: number;
  height?: number;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain';
  daily_calories: number;
  created_at: string;
  updated_at: string;
}

export class User {
  constructor(public data: UserData) {}

  static async findById(telegramId: number): Promise<User | null> {
    const userData = await dbGet(
      'SELECT * FROM users WHERE telegram_id = ?',
      [telegramId]
    ) as UserData;
    
    return userData ? new User(userData) : null;
  }

  static async findOrCreate(telegramId: number, firstName: string): Promise<User> {
    let user = await User.findById(telegramId);
    
    if (!user) {
      await dbRun(
        'INSERT INTO users (telegram_id, first_name) VALUES (?, ?)',
        [telegramId, firstName]
      );
      user = await User.findById(telegramId);
    }
    
    return user!;
  }

  async updateProfile(updates: Partial<UserData>): Promise<void> {
    const fields = Object.keys(updates).filter(key => key !== 'telegram_id');
    const values = fields.map(key => updates[key as keyof UserData]);
    
    // Recalculate calories if body metrics changed
    if (updates.age || updates.weight || updates.height || updates.activity_level || updates.goal) {
      const calories = this.calculateDailyCalories(updates);
      updates.daily_calories = calories;
    }
    
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    await dbRun(
      `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE telegram_id = ?`,
      [...values, this.data.telegram_id]
    );
    
    // Update local data
    Object.assign(this.data, updates);
  }

  private calculateDailyCalories(updates: Partial<UserData> = {}): number {
    const age = updates.age ?? this.data.age ?? 25;
    const weight = updates.weight ?? this.data.weight ?? 70;
    const height = updates.height ?? this.data.height ?? 170;
    const activityLevel = updates.activity_level ?? this.data.activity_level;
    const goal = updates.goal ?? this.data.goal;
    
    const bmr = calculateBMR(weight, height, age, 'male'); // Simplified - add gender later
    return calculateDailyCalories(bmr, activityLevel, goal);
  }

  async getTodayCalories(): Promise<number> {
    const result = await dbGet(
      `SELECT SUM(calories) as total FROM food_entries 
       WHERE telegram_id = ? AND date(created_at) = date('now')`,
      [this.data.telegram_id]
    ) as { total: number };
    
    return result?.total || 0;
  }

  async getTodayMacros(): Promise<{protein: number, carbs: number, fat: number}> {
    const result = await dbGet(
      `SELECT SUM(protein) as protein, SUM(carbs) as carbs, SUM(fat) as fat 
       FROM food_entries WHERE telegram_id = ? AND date(created_at) = date('now')`,
      [this.data.telegram_id]
    ) as {protein: number, carbs: number, fat: number};
    
    return {
      protein: result?.protein || 0,
      carbs: result?.carbs || 0,
      fat: result?.fat || 0
    };
  }

  async getWeeklyStats(): Promise<Array<{date: string, calories: number}>> {
    const stats = await dbAll(
      `SELECT date(created_at) as date, SUM(calories) as calories 
       FROM food_entries 
       WHERE telegram_id = ? AND created_at >= date('now', '-7 days')
       GROUP BY date(created_at) ORDER BY date`,
      [this.data.telegram_id]
    ) as Array<{date: string, calories: number}>;
    
    return stats;
  }
}
